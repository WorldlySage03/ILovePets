import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile as firebaseUpdateProfile,
  auth,
} from '../services/firebase.js';
import { get, patch, post } from '../services/api.js';

const AuthContext = createContext(null);

function normalizeUser(raw) {
  if (!raw) return null;
  return {
    ...raw,
    id: String(raw.id ?? raw._id ?? ''),
  };
}

const defaultAuthValue = {
  user: null,
  loading: true,
  login: async () => null,
  register: async () => null,
  registerAdmin: async () => null,
  logout: async () => {},
  updateProfile: async () => null,
  updateUser: async () => null,
  fetchUsers: async () => [],
  sendPasswordReset: async () => {},
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const pendingSignupRef = useRef(null);
  const pendingPortalRef = useRef(null);
  const syncInFlightRef = useRef(new Map());

  const syncFirebaseUser = useCallback(async (firebaseUser, explicitMeta = null) => {
    if (!firebaseUser) return null;

    const existingPromise = syncInFlightRef.current.get(firebaseUser.uid);
    if (existingPromise) {
      return existingPromise;
    }

    const meta = explicitMeta || pendingSignupRef.current;
    if (pendingSignupRef.current) {
      pendingSignupRef.current = null;
    }

    const portal = explicitMeta?.portal ?? pendingPortalRef.current;
    if (pendingPortalRef.current) {
      pendingPortalRef.current = null;
    }

    const promise = (async () => {
      if (meta?.isAdmin) {
        const res = await post('/auth/admin/register', {
          name: meta.name,
          phone: meta.phone,
          adminSecret: meta.adminSecret,
        });
        await firebaseUser.getIdToken(true).catch(() => {});
        const synced = normalizeUser(res.data);
        setUser(synced);
        return synced;
      }

      const payload = {
        firebaseUid: firebaseUser.uid,
        email: firebaseUser.email,
      };
      if (meta?.name) payload.name = meta.name;
      else if (firebaseUser.displayName) payload.name = firebaseUser.displayName;
      if (meta?.phone) payload.phone = meta.phone;
      if (meta?.role) payload.role = meta.role;
      if (portal) payload.portal = portal;

      const res = await post('/auth/sync', payload);
      const synced = normalizeUser(res.data);
      setUser(synced);
      return synced;
    })();

    syncInFlightRef.current.set(firebaseUser.uid, promise);
    try {
      return await promise;
    } finally {
      syncInFlightRef.current.delete(firebaseUser.uid);
    }
  }, []);

  useEffect(() => {
    let active = true;

    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!active) return;

      if (firebaseUser) {
        try {
          await syncFirebaseUser(firebaseUser);
        } catch (error) {
          console.error('[AuthContext] sync failed:', error.message);
          if (active) setUser(null);
        }
      } else {
        if (active) setUser(null);
      }

      if (active) setLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [syncFirebaseUser]);

  const login = useCallback(
    async (email, password, options = {}) => {
      pendingSignupRef.current = null;
      pendingPortalRef.current = options.portal || null;
      const cred = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      try {
        return await syncFirebaseUser(cred.user, options.portal ? { portal: options.portal } : null);
      } catch (err) {
        await signOut(auth).catch(() => {});
        setUser(null);
        throw err;
      }
    },
    [syncFirebaseUser]
  );

  const register = useCallback(
    async ({ name, email, phone, role, password }) => {
      const meta = {
        name: name?.trim(),
        phone: phone?.trim(),
        role: role === 'seller' ? 'seller' : 'buyer',
      };
      pendingPortalRef.current = null;
      pendingSignupRef.current = meta;
      const cred = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      if (meta.name) {
        try {
          await firebaseUpdateProfile(cred.user, { displayName: meta.name });
        } catch {
          // Non-fatal; MongoDB receives the name directly via syncFirebaseUser
        }
      }
      try {
        return await syncFirebaseUser(cred.user, meta);
      } catch (err) {
        // Avoid leaving an unsynced Firebase session cached that would re-sync as buyer on reload.
        await signOut(auth).catch(() => {});
        setUser(null);
        throw err;
      }
    },
    [syncFirebaseUser]
  );

  const registerAdmin = useCallback(
    async ({ name, email, phone, password, adminSecret }) => {
      const meta = {
        isAdmin: true,
        name: name?.trim(),
        phone: phone?.trim(),
        adminSecret,
      };
      pendingPortalRef.current = null;
      pendingSignupRef.current = meta;
      const cred = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      if (meta.name) {
        try {
          await firebaseUpdateProfile(cred.user, { displayName: meta.name });
        } catch {
          // Non-fatal
        }
      }
      try {
        return await syncFirebaseUser(cred.user, meta);
      } catch (err) {
        await signOut(auth).catch(() => {});
        setUser(null);
        throw err;
      }
    },
    [syncFirebaseUser]
  );

  const logout = useCallback(async () => {
    pendingSignupRef.current = null;
    pendingPortalRef.current = null;
    await signOut(auth);
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (patchData) => {
    const data = await patch('/users/me', patchData);
    const updated = normalizeUser(data.data);
    setUser((current) => (current ? { ...current, ...updated } : updated));
    return updated;
  }, []);

  const updateUser = useCallback(async (id, patchData) => {
    if (patchData.role) {
      const data = await patch(`/admin/users/${id}/role`, { role: patchData.role });
      return normalizeUser(data.data);
    }
    if (patchData.status !== undefined) {
      const data = await patch(`/admin/users/${id}/active`, {
        isActive: patchData.status === 'active',
      });
      return normalizeUser(data.data);
    }
    throw new Error('updateUser requires role or status');
  }, []);

  const fetchUsers = useCallback(async () => {
    const data = await get('/admin/users');
    return (data.data ?? []).map(normalizeUser);
  }, []);

  const sendPasswordReset = useCallback(async (email) => {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase());
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      registerAdmin,
      logout,
      updateProfile,
      updateUser,
      fetchUsers,
      sendPasswordReset,
    }),
    [user, loading, login, register, registerAdmin, logout, updateProfile, updateUser, fetchUsers, sendPasswordReset]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  return context ?? defaultAuthValue;
}
