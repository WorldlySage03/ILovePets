import { Search } from 'lucide-react';
import { Checkbox, Input, Select } from '@/components/ui';
import SpeciesIcon from './SpeciesIcon';
import { CITIES } from '@/data/locations';
import { LISTING_TYPES, SPECIES } from '@/config/constants';
import { cn } from '@/utils/cn';

const typeOptions = [
  { value: '', label: 'All' },
  { value: LISTING_TYPES.ADOPTION, label: 'Adoption' },
  { value: LISTING_TYPES.SALE, label: 'For sale' },
];

// Filter panel for the browse page. State lives in the URL (see BrowsePetsPage).
export default function PetFilters({ filters, setFilter, onReset, className }) {
  const showPrice = filters.type !== LISTING_TYPES.ADOPTION;

  return (
    <div className={cn('space-y-5 rounded-xl border border-slate-200 bg-white p-5', className)}>
      <div className="relative">
        <Input
          label="Search"
          type="search"
          placeholder="Name, breed or keyword"
          value={filters.q}
          onChange={(event) => setFilter('q', event.target.value)}
          inputClassName="pl-9"
        />
        <Search className="pointer-events-none absolute bottom-2.5 left-3 h-4 w-4 text-slate-400" aria-hidden="true" />
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-slate-700">Listing type</legend>
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
          {typeOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={filters.type === option.value}
              onClick={() => setFilter('type', option.value)}
              className={cn(
                'rounded-md px-2 py-1.5 text-sm font-medium',
                filters.type === option.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-slate-700">Species</legend>
        <div className="flex flex-wrap gap-2">
          {['', ...SPECIES].map((species) => {
            const active = filters.species === species;
            return (
              <button
                key={species || 'all'}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter('species', species)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm',
                  active
                    ? 'border-primary-600 bg-primary-50 font-medium text-primary-800'
                    : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                )}
              >
                {species && <SpeciesIcon species={species} className="h-4 w-4" />}
                {species || 'All'}
              </button>
            );
          })}
        </div>
      </fieldset>

      <Select
        label="City"
        value={filters.city}
        onChange={(event) => setFilter('city', event.target.value)}
        options={CITIES}
        placeholder="All cities"
      />

      {showPrice && (
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-slate-700">Price (BDT)</legend>
          <div className="grid grid-cols-2 gap-3">
            <Input
              aria-label="Minimum price"
              type="number"
              min="0"
              placeholder="Min"
              value={filters.minPrice}
              onChange={(event) => setFilter('minPrice', event.target.value)}
            />
            <Input
              aria-label="Maximum price"
              type="number"
              min="0"
              placeholder="Max"
              value={filters.maxPrice}
              onChange={(event) => setFilter('maxPrice', event.target.value)}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500">Adoption pets are free and count as ৳ 0.</p>
        </fieldset>
      )}

      <Checkbox
        label="Vaccinated only"
        checked={filters.vaccinated}
        onChange={(event) => setFilter('vaccinated', event.target.checked)}
      />

      <button type="button" onClick={onReset} className="text-sm font-medium text-primary-700 hover:underline">
        Clear all filters
      </button>
    </div>
  );
}
