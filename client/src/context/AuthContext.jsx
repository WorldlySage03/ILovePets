import { createContext, useContext, useState } from 'react';

// Demo accounts for the frontend. Replace with Firebase Authentication later.
const demoUsers = [
  { id: 'b1', name: 'Rafi Ahmed', email: 'buyer@ilovepets.bd', role: 'buyer' },
  { id: 's1', name: 'Paws Care Shelter', email: 'seller@ilovepets.bd', role: 'seller' },
  { id: 'a1', name: 'Admin', email: 'admin@ilovepets.bd', role: 'admin' },
];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('ilovepets-user');
    return saved ? JSON.parse(saved) : null;
  });

  function saveUser(newUser) {
    setUser(newUser);
    if (newUser) {
      localStorage.setItem('ilovepets-user', JSON.stringify(newUser));
    } else {
      localStorage.removeItem('ilovepets-user');
    }
  }

  function login(email) {
    const found = demoUsers.find((u) => u.email === email.trim().toLowerCase());
    if (!found) {
      throw new Error('No account found with this email.');
    }
    saveUser(found);
    return found;
  }

  function register(name, email, role) {
    const newUser = { id: 'u' + Date.now(), name, email, role };
    saveUser(newUser);
    return newUser;
  }

  function logout() {
    saveUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
