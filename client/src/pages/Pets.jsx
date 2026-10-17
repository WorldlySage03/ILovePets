import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PetCard from '../components/PetCard';
import { pets, cities, speciesList } from '../data/pets';

const inputClass =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-primary-600 focus:outline-none';

export default function Pets({ favorites, onToggleFavorite }) {
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [species, setSpecies] = useState('');
  const [city, setCity] = useState('');
  const [type, setType] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  function resetFilters() {
    setSearch('');
    setSpecies('');
    setCity('');
    setType('');
    setMinPrice('');
    setMaxPrice('');
  }

  const filteredPets = pets.filter((pet) => {
    if (pet.status !== 'approved') return false;

    const text = (pet.name + ' ' + pet.breed + ' ' + pet.description).toLowerCase();
    if (search && !text.includes(search.toLowerCase())) return false;
    if (species && pet.species !== species) return false;
    if (city && pet.city !== city) return false;
    if (type && pet.type !== type) return false;
    if (minPrice && (pet.price === null || pet.price < Number(minPrice))) return false;
    if (maxPrice && (pet.price === null || pet.price > Number(maxPrice))) return false;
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
          )}
        </div>
      </div>
    </div>
  );
}
