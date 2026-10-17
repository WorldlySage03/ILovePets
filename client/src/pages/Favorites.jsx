import { Link, Navigate } from 'react-router-dom';
import PetCard from '../components/PetCard';
import { useAuth } from '../context/AuthContext';
import { pets } from '../data/pets';

export default function Favorites({ favorites, onToggleFavorite }) {
  const { user } = useAuth();

  // only logged-in buyers can see this page
  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'buyer') return <Navigate to={user.role === 'seller' ? '/seller' : '/admin'} />;

  const favoritePets = pets.filter((pet) => favorites.includes(pet.id));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-semibold text-slate-900">My favorites</h1>
      <p className="mt-1 text-sm text-slate-600">Pets you have saved for later.</p>

      {favoritePets.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="text-sm text-slate-500">You have not saved any pets yet.</p>
          <Link to="/pets" className="mt-3 inline-block text-sm font-medium text-primary-700 hover:underline">
            Browse pets
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {favoritePets.map((pet) => (
            <PetCard key={pet.id} pet={pet} isFavorite={true} onToggleFavorite={onToggleFavorite} />
          ))}
        </div>
      )}
    </div>
  );
}
