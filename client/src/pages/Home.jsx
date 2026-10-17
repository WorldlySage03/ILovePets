import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PetCard from '../components/PetCard';
import { pets } from '../data/pets';

export default function Home({ favorites, onToggleFavorite }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const recentPets = pets.filter((p) => p.status === 'approved').slice(0, 4);

  function handleSearch(e) {
    e.preventDefault();
    navigate(query ? `/pets?q=${encodeURIComponent(query)}` : '/pets');
  }

  return (
    <div>
      {/* hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h1 className="max-w-2xl text-3xl font-semibold text-slate-900 sm:text-4xl">
            Find a pet, or help one in need.
          </h1>
          <p className="mt-4 max-w-2xl text-slate-600">
            Adopt for free, buy or sell pets, and report street animals in distress, all in one
            place for Bangladesh.
          </p>

          <form onSubmit={handleSearch} className="mt-8 flex max-w-xl flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, breed or keyword"
              className="flex-1 rounded-md border border-slate-300 px-3 py-2.5 text-sm focus:border-primary-600 focus:outline-none"
            />
            <button type="submit" className="rounded-md bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700">
              Search
            </button>
          </form>
        </div>
      </section>

      {/* how it works */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-xl font-semibold text-slate-900">What you can do</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h3 className="font-semibold text-slate-900">Adopt for free</h3>
            <p className="mt-2 text-sm text-slate-600">
              Browse pets from shelters and message them on WhatsApp to start the adoption.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h3 className="font-semibold text-slate-900">Buy or sell</h3>
            <p className="mt-2 text-sm text-slate-600">
              Sale listings show prices in BDT, medical records and the seller's contact.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h3 className="font-semibold text-slate-900">Report a stray</h3>
            <p className="mt-2 text-sm text-slate-600">
              Found an injured or abandoned animal? Report it and follow the rescue status.
            </p>
            <Link to="/report-stray" className="mt-3 inline-block text-sm font-medium text-primary-700 hover:underline">
              Report now
            </Link>
          </div>
        </div>
      </section>

      {/* recent listings */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">Recent listings</h2>
          <Link to="/pets" className="text-sm font-medium text-primary-700 hover:underline">
            View all
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recentPets.map((pet) => (
            <PetCard
              key={pet.id}
              pet={pet}
              isFavorite={favorites.includes(pet.id)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
