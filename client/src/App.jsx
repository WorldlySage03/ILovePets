import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import Pets from './pages/Pets';
import PetDetails from './pages/PetDetails';
import ReportStray from './pages/ReportStray';
import Login from './pages/Login';
import Register from './pages/Register';
import Favorites from './pages/Favorites';
import SellerDashboard from './pages/SellerDashboard';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  // ids of the pets the user has bookmarked
  const [favorites, setFavorites] = useState([]);

  function toggleFavorite(petId) {
    if (favorites.includes(petId)) {
      setFavorites(favorites.filter((id) => id !== petId));
    } else {
      setFavorites([...favorites, petId]);
    }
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
          <Route path="/favorites" element={<Favorites favorites={favorites} onToggleFavorite={toggleFavorite} />} />
          <Route path="/seller" element={<SellerDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
