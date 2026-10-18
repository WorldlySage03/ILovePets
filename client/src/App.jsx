<<<<<<< HEAD
import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
=======
import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6

import Home from './pages/Home';
import Pets from './pages/Pets';
import PetDetails from './pages/PetDetails';
import ReportStray from './pages/ReportStray';
import Login from './pages/Login';
import Register from './pages/Register';
import Favorites from './pages/Favorites';
import SellerDashboard from './pages/SellerDashboard';
import AdminDashboard from './pages/AdminDashboard';

<<<<<<< HEAD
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
=======
export default function App() {
  // ids of the pets the user has bookmarked
  const [favorites, setFavorites] = useState([]);

  function toggleFavorite(petId) {
    if (favorites.includes(petId)) {
      setFavorites(favorites.filter((id) => id !== petId));
    } else {
      setFavorites([...favorites, petId]);
    }
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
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
<<<<<<< HEAD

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
=======
          <Route path="/favorites" element={<Favorites favorites={favorites} onToggleFavorite={toggleFavorite} />} />
          <Route path="/seller" element={<SellerDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
        </Routes>
      </main>
      <Footer />
    </div>
  );
<<<<<<< HEAD
}
=======
}
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
