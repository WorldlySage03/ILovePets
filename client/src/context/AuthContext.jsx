import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const AuthContext = createContext(null);

// Fallback only: used when the server cannot be reached.
// When the server answers, its role always wins.
const roleCache = {
  get: (uid) => localStorage.getItem(`ilovepets-role-${uid}`),
  set: (uid, role) => localStorage.setItem(`ilovepets-role-${uid}`, role),
};

function toUser(fbUser, role) {
  return {
    id: fbUser.uid,
    name: fbUser.displayName || fbUser.email.split('@')[0],
    email: fbUser.email,
    role,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const registering = useRef(false); // stops the listener racing with register()

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setLoading(false);
        return;
      }
      if (registering.current) return; // register() will set the user itself

      let role = roleCache.get(fbUser.uid) || 'buyer';
      try {
        const token = await fbUser.getIdToken();
        const headers = {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        };

        let res = await fetch(`${API}/api/users/me`, { headers });

        // Profile missing in MongoDB (e.g. the server was down at signup): create it now
        if (res.status === 404) {
          res = await fetch(`${API}/api/users`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ name: fbUser.displayName || '', role }),
          });
        }

        if (res.ok) {
          const profile = await res.json();
          role = profile.role || 'buyer'; // the server is the source of truth
        }
      } catch {
        // server unreachable: keep the cached role
      }
      roleCache.set(fbUser.uid, role);
      setUser(toUser(fbUser, role));
      setLoading(false);
    });
    return unsub;
  }, []);

  async function login(email, password) {
    // onAuthStateChanged sets the user; no need to set it here
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return cred.user;
  }

  async function loginWithGoogle() {
    const cred = await signInWithPopup(auth, googleProvider);
    return cred.user;
  }

  async function register(name, email, password, role = 'buyer', phone = '') {
    // Admins are never self-registered
    const safeRole = role === 'seller' ? 'seller' : 'buyer';
    registering.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: name });

      let finalRole = safeRole;
      try {
        const token = await cred.user.getIdToken();
        const res = await fetch(`${API}/api/users`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name, role: safeRole, phone }),
        });
        if (res.ok) {
          const profile = await res.json();
          finalRole = profile.role || safeRole;
        }
      } catch {
        // server unreachable: the profile is created automatically on the next login
      }

      roleCache.set(cred.user.uid, finalRole);
      const newUser = toUser(cred.user, finalRole);
      setUser(newUser);
      setLoading(false);
      return newUser;
    } finally {
      registering.current = false;
    }
  }

  function logout() {
    return signOut(auth);
  }

  async function getToken() {
    return auth.currentUser ? auth.currentUser.getIdToken() : null;
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, loginWithGoogle, register, logout, getToken }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}