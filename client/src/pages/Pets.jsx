<<<<<<< HEAD
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PetCard from '../components/PetCard';
import { api } from '../api';
import { cities, speciesList } from '../data/pets';
=======
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PetCard from '../components/PetCard';
import { pets, cities, speciesList } from '../data/pets';
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6

const inputClass =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-primary-600 focus:outline-none';

export default function Pets({ favorites, onToggleFavorite }) {
  const [searchParams] = useSearchParams();

<<<<<<< HEAD
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

=======
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [species, setSpecies] = useState('');
  const [city, setCity] = useState('');
  const [type, setType] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

<<<<<<< HEAD
  // Load approved pets once from the API
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await api('/pets');
        if (!cancelled) setPets(data);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load pets.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

=======
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
  function resetFilters() {
    setSearch('');
    setSpecies('');
    setCity('');
    setType('');
    setMinPrice('');
    setMaxPrice('');
  }

  const filteredPets = pets.filter((pet) => {
<<<<<<< HEAD
=======
    if (pet.status !== 'approved') return false;

>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
    const text = (pet.name + ' ' + pet.breed + ' ' + pet.description).toLowerCase();
    if (search && !text.includes(search.toLowerCase())) return false;
    if (species && pet.species !== species) return false;
    if (city && pet.city !== city) return false;
    if (type && pet.type !== type) return false;
<<<<<<< HEAD

    // Adoption listings are free, so a price filter only applies to sale listings
    if (minPrice || maxPrice) {
      if (pet.type === 'adoption') return false;
      if (minPrice && pet.price < Number(minPrice)) return false;
      if (maxPrice && pet.price > Number(maxPrice)) return false;
    }
=======
    if (minPrice && (pet.price === null || pet.price < Number(minPrice))) return false;
    if (maxPrice && (pet.price === null || pet.price > Number(maxPrice))) return false;
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-semibold text-slate-900">Browse pets</h1>
      <p className="mt-1 text-sm text-slate-600">
        Adoption and sale listings in one place.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-4">
        {/* filters */}
        <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 lg:self-start">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Filters</h2>
            <button onClick={resetFilters} className="text-sm text-primary-700 hover:underline">
              Reset
            </button>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Search</label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name or breed"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Species</label>
            <select value={species} onChange={(e) => setSpecies(e.target.value)} className={inputClass}>
              <option value="">All</option>
              {speciesList.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">City</label>
            <select value={city} onChange={(e) => setCity(e.target.value)} className={inputClass}>
              <option value="">All</option>
              {cities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Listing type</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className={inputClass}>
              <option value="">Adoption and sale</option>
              <option value="adoption">Adoption</option>
              <option value="sale">For sale</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Price (BDT)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min"
                className={inputClass}
              />
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* results */}
        <div className="lg:col-span-3">
<<<<<<< HEAD
          {loading ? (
            <p className="text-sm text-slate-600">Loading pets...</p>
          ) : error ? (
            <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
              {error} Make sure the server is running.
            </div>
          ) : (
            <>
              <p className="mb-4 text-sm text-slate-600">{filteredPets.length} pets found</p>
              {filteredPets.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">
                  {pets.length === 0
                    ? 'No pets have been listed yet.'
                    : 'No pets match your filters.'}
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredPets.map((pet) => (
                    <PetCard
                      key={pet._id}
                      pet={pet}
                      isFavorite={favorites.includes(pet._id)}
                      onToggleFavorite={onToggleFavorite}
                    />
                  ))}
                </div>
              )}
            </>
=======
          <p className="mb-4 text-sm text-slate-600">{filteredPets.length} pets found</p>
          {filteredPets.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">
              No pets match your filters.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredPets.map((pet) => (
                <PetCard
                  key={pet.id}
                  pet={pet}
                  isFavorite={favorites.includes(pet.id)}
                  onToggleFavorite={onToggleFavorite}
                />
              ))}
            </div>
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
          )}
        </div>
      </div>
    </div>
  );
<<<<<<< HEAD
}
=======
}
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
