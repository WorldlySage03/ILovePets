import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Pets from './pages/Pets';
import PetDetails from './pages/PetDetails';
import ReportStray from './pages/ReportStray';
import Login from './pages/Login';
import Register from './pages/Register';
import Favorites from './pages/Favorites';
import SellerDashboard from './pages/SellerDashboard';
import AdminDashboard from './pages/AdminDashboard';

function loadFavorites(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function App() {
  const { user } = useAuth();

  // Each logged-in user gets their own saved list; logged-out visitors share a "guest" list
  const storageKey = `ilovepets-favorites-${user?.id || 'guest'}`;

  // ids (_id) of the pets the user has bookmarked
  const [favorites, setFavorites] = useState(() => loadFavorites(storageKey));

  // Switch lists when someone logs in or out
  useEffect(() => {
    setFavorites(loadFavorites(storageKey));
  }, [storageKey]);

  function toggleFavorite(petId) {
    const next = favorites.includes(petId)
      ? favorites.filter((id) => id !== petId)
      : [...favorites, petId];

    setFavorites(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home favorites={favorites} onToggleFavorite={toggleFavorite} />} />
          <Route path="/pets" element={<Pets favorites={favorites} onToggleFavorite={toggleFavorite} />} />
          <Route path="/pets/:id" element={<PetDetails favorites={favorites} onToggleFavorite={toggleFavorite} />} />
          <Route path="/report-stray" element={<ReportStray />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/favorites"
            element={
              <ProtectedRoute>
                <Favorites favorites={favorites} onToggleFavorite={toggleFavorite} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seller"
            element={
              <ProtectedRoute roles={['seller']}>
                <SellerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}