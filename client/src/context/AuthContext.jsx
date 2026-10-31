import { createContext, useCallback, useContext, useMemo } from 'react';
import usePersistedState from '@/hooks/usePersistedState';
import { seedUsers } from '@/data/users';
import { ROLES } from '@/config/constants';

// Mock authentication. Replace the internals with Firebase Authentication plus a
// backend user-sync call; the shape exposed to the pages should stay the same.

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [users, setUsers] = usePersistedState('users', seedUsers);
  const [sessionId, setSessionId] = usePersistedState('session', null);

  // A suspended account is treated as logged out.
  const user = useMemo(
    () => users.find((item) => item.id === sessionId && item.status !== 'suspended') ?? null,
    [users, sessionId]
  );

  const login = useCallback(
    (email, password) => {
      const found = users.find((item) => item.email === email.trim().toLowerCase());
      if (!found) throw new Error('No account found with this email.');
      if (!password) throw new Error('Please enter your password.');
      if (found.status === 'suspended') {
        throw new Error('This account has been suspended. Please contact support.');
      }
      setSessionId(found.id);
      return found;
    },
    [users, setSessionId]
  );

  const register = useCallback(
    ({ name, email, phone, role }) => {
      const normalizedEmail = email.trim().toLowerCase();
      if (users.some((item) => item.email === normalizedEmail)) {
        throw new Error('An account with this email already exists.');
      }
      const newUser = {
        id: `u-${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        // Admin accounts can never be created from the sign-up form.
        role: role === ROLES.SELLER ? ROLES.SELLER : ROLES.BUYER,
        status: 'active',
        alertsEnabled: true,
        location: null,
        createdAt: new Date().toISOString(),
      };
      setUsers((current) => [newUser, ...current]);
      setSessionId(newUser.id);
      return newUser;
    },
    [users, setUsers, setSessionId]
  );

  const logout = useCallback(() => setSessionId(null), [setSessionId]);

  // Admin: change any user. Self: use updateProfile.
  const updateUser = useCallback(
    (id, patch) => {
      setUsers((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    },
    [setUsers]
  );

  const updateProfile = useCallback(
    (patch) => {
      if (user) updateUser(user.id, patch);
    },
    [user, updateUser]
  );

  const value = useMemo(
    () => ({ user, users, login, register, logout, updateUser, updateProfile }),
    [user, users, login, register, logout, updateUser, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
