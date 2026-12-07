import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  updateProfile as firebaseUpdateProfile,
  auth,
  googleProvider,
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
  pendingRoleProfile: null,
  pendingVerificationUser: null,
  login: async () => null,
  loginWithGoogle: async () => null,
  completeGoogleRegistration: async () => null,
  resendVerificationEmail: async () => {},
  checkEmailVerified: async () => ({ verified: false }),
  cancelPendingAuth: async () => {},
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
  const [pendingRoleProfile, setPendingRoleProfile] = useState(null);
  const [pendingVerificationUser, setPendingVerificationUser] = useState(null);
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
      if (firebaseUser.photoURL) payload.avatarUrl = firebaseUser.photoURL;
      if (meta?.role) payload.role = meta.role;
      if (portal) payload.portal = portal;
      payload.intent = meta?.intent || (meta?.role ? 'register' : 'login');

      const res = await post('/auth/sync', payload);
      if (res?.needsRoleSelection) {
        const profile = res.data ?? {
          email: firebaseUser.email,
          name: firebaseUser.displayName || '',
          avatarUrl: firebaseUser.photoURL || '',
        };
        setUser(null);
        setPendingVerificationUser(null);
        setPendingRoleProfile(profile);
        return { needsRoleSelection: true, profile };
      }

      if (res?.needsEmailVerification) {
        const profile = res.data ?? {
          email: firebaseUser.email,
          name: firebaseUser.displayName || '',
        };
        setUser(null);
        setPendingRoleProfile(null);
        setPendingVerificationUser(profile);
        return { needsEmailVerification: true, profile };
      }

      setPendingRoleProfile(null);
      setPendingVerificationUser(null);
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
        if (active) {
          setPendingRoleProfile(null);
          setPendingVerificationUser(null);
          setUser(null);
        }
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

  const loginWithGoogle = useCallback(
    async (options = {}) => {
      const meta = {
        intent: options.role ? 'register' : 'login',
      };
      if (options.role === 'seller' || options.role === 'buyer') {
        meta.role = options.role;
      }
      if (options.portal) {
        meta.portal = options.portal;
      }
      pendingPortalRef.current = meta.portal || null;
      pendingSignupRef.current = meta;

      let cred;
      try {
        cred = await signInWithPopup(auth, googleProvider);
      } catch (popupErr) {
        pendingPortalRef.current = null;
        pendingSignupRef.current = null;
        throw popupErr;
      }

      try {
        return await syncFirebaseUser(cred.user, meta);
      } catch (err) {
        await signOut(auth).catch(() => {});
        setPendingRoleProfile(null);
        setUser(null);
        throw err;
      }
    },
    [syncFirebaseUser]
  );

  const completeGoogleRegistration = useCallback(
    async ({ role, phone, name }) => {
      const current = auth.currentUser;
      if (!current) {
        throw new Error('Your Google session expired. Please click Continue with Google again.');
      }
      const meta = {
        role: role === 'seller' ? 'seller' : 'buyer',
        intent: 'register',
        portal: 'public',
        ...(phone?.trim() ? { phone: phone.trim() } : {}),
        ...(name?.trim() ? { name: name.trim() } : {}),
      };
      pendingPortalRef.current = 'public';
      pendingSignupRef.current = meta;
      return syncFirebaseUser(current, meta);
    },
    [syncFirebaseUser]
  );

  const cancelPendingAuth = useCallback(async () => {
    pendingSignupRef.current = null;
    pendingPortalRef.current = null;
    await signOut(auth).catch(() => {});
    setPendingRoleProfile(null);
    setPendingVerificationUser(null);
    setUser(null);
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) {
      throw new Error('Your session expired. Please log in again to resend the verification link.');
    }
    await sendEmailVerification(current);
  }, []);

  const checkEmailVerified = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) {
      throw new Error('Your session expired. Please log in again.');
    }
    await current.reload();
    if (!current.emailVerified) {
      return { verified: false };
    }
    await current.getIdToken(true);
    const synced = await syncFirebaseUser(current, { portal: 'public', intent: 'login' });
    return { verified: true, user: synced };
  }, [syncFirebaseUser]);

  const register = useCallback(
    async ({ name, email, phone, role, password }) => {
      const meta = {
        name: name?.trim(),
        phone: phone?.trim(),
        role: role === 'seller' ? 'seller' : 'buyer',
        intent: 'register',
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
      let verificationSent = false;
      try {
        await sendEmailVerification(cred.user);
        verificationSent = true;
      } catch (verifyErr) {
        console.warn('[AuthContext] sendEmailVerification warning:', verifyErr.message);
      }
      try {
        const result = await syncFirebaseUser(cred.user, meta);
        if (result?.needsEmailVerification) {
          return { ...result, verificationSent };
        }
        return result;
      } catch (err) {
        // Avoid leaving an unsynced Firebase session cached that would re-sync as buyer on reload.
        await signOut(auth).catch(() => {});
        setPendingVerificationUser(null);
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
    setPendingRoleProfile(null);
    setPendingVerificationUser(null);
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
      pendingRoleProfile,
      pendingVerificationUser,
      login,
      loginWithGoogle,
      completeGoogleRegistration,
      resendVerificationEmail,
      checkEmailVerified,
      cancelPendingAuth,
      register,
      registerAdmin,
      logout,
      updateProfile,
      updateUser,
      fetchUsers,
      sendPasswordReset,
    }),
    [
      user,
      loading,
      pendingRoleProfile,
      pendingVerificationUser,
      login,
      loginWithGoogle,
      completeGoogleRegistration,
      resendVerificationEmail,
      checkEmailVerified,
      cancelPendingAuth,
      register,
      registerAdmin,
      logout,
      updateProfile,
      updateUser,
      fetchUsers,
      sendPasswordReset,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  return context ?? defaultAuthValue;
}
