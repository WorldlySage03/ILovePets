import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PawPrint, SlidersHorizontal } from 'lucide-react';
import PetCard from '@/components/pets/PetCard';
import PetFilters from '@/components/pets/PetFilters';
import { Button, EmptyState, PageHeader, Select } from '@/components/ui';
import { usePets } from '@/context/PetsContext';
import { useUserLocation } from '@/context/UserLocationContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { getAreaCoords } from '@/data/locations';
import { LISTING_TYPES, PAGE_SIZE } from '@/config/constants';
import { cn } from '@/utils/cn';
import { distanceKm } from '@/utils/geo';

const priceOf = (pet) => (pet.listingType === LISTING_TYPES.SALE ? pet.price : 0);

// Filters are stored in the URL (?q=&species=&city=&type=&minPrice=&maxPrice=&vaccinated=1&sort=)
// so searches can be shared and the back button works.
export default function BrowsePetsPage() {
  useDocumentTitle('Browse pets');
  const { publicPets, fetchPets } = usePets();
  const { location } = useUserLocation();
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    fetchPets().catch(() => {});
  }, [fetchPets]);

  const filters = useMemo(
    () => ({
      q: params.get('q') ?? '',
      species: params.get('species') ?? '',
      city: params.get('city') ?? '',
      type: params.get('type') ?? '',
      minPrice: params.get('minPrice') ?? '',
      maxPrice: params.get('maxPrice') ?? '',
      vaccinated: params.get('vaccinated') === '1',
    }),
    [params]
  );
  const sort = params.get('sort') ?? 'newest';

  useEffect(() => {
    if (!location && sort === 'nearest') {
      setFilter('sort', '');
    }
  }, [location, sort]);

  function setFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value === '' || value === false) next.delete(key);
    else next.set(key, value === true ? '1' : value);
    setParams(next, { replace: true });
    setVisible(PAGE_SIZE);
  }

  function resetFilters() {
    setParams({}, { replace: true });
    setVisible(PAGE_SIZE);
  }

  const results = useMemo(() => {
    const term = filters.q.trim().toLowerCase();
    const min = filters.minPrice !== '' ? Number(filters.minPrice) : null;
    const max = filters.maxPrice !== '' ? Number(filters.maxPrice) : null;
    const usePrice = filters.type !== LISTING_TYPES.ADOPTION;

    const list = publicPets
      .filter((pet) => {
        if (term && !`${pet.name} ${pet.breed} ${pet.species} ${pet.description}`.toLowerCase().includes(term)) {
          return false;
        }
        if (filters.species && pet.species !== filters.species) return false;
        if (filters.city && pet.city !== filters.city) return false;
        if (filters.type && pet.listingType !== filters.type) return false;
        if (filters.vaccinated && !pet.medicalRecords.includes('Vaccinated')) return false;
        if (usePrice && min !== null && priceOf(pet) < min) return false;
        if (usePrice && max !== null && priceOf(pet) > max) return false;
        return true;
      })
      .map((pet) => ({
        pet,
        km: location ? distanceKm(location, getAreaCoords(pet.city, pet.area)) : null,
      }));

    if (sort === 'price-asc') list.sort((a, b) => priceOf(a.pet) - priceOf(b.pet));
    else if (sort === 'price-desc') list.sort((a, b) => priceOf(b.pet) - priceOf(a.pet));
    else if (sort === 'nearest' && location) list.sort((a, b) => a.km - b.km);
    else list.sort((a, b) => new Date(b.pet.createdAt) - new Date(a.pet.createdAt));

    return list;
  }, [publicPets, filters, sort, location]);

  const sortOptions = [
    { value: 'newest', label: 'Newest first' },
    { value: 'price-asc', label: 'Price: low to high' },
    { value: 'price-desc', label: 'Price: high to low' },
    ...(location ? [{ value: 'nearest', label: 'Nearest to me' }] : []),
  ];

  return (
    <div className="container-page py-10">
      <PageHeader
        title="Browse pets"
        description="Adoption and sale listings in one feed. Every listing has been reviewed by an admin."
      />

      <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
        <aside>
          <Button
            variant="outline"
            onClick={() => setShowFilters((current) => !current)}
            aria-expanded={showFilters}
            className="mb-4 w-full lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            {showFilters ? 'Hide filters' : 'Show filters'}
          </Button>
          <div className={cn(showFilters ? 'block' : 'hidden', 'lg:sticky lg:top-24 lg:block')}>
            <PetFilters filters={filters} setFilter={setFilter} onReset={resetFilters} />
          </div>
        </aside>

        <section aria-live="polite">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-600">
              <span className="font-semibold text-slate-900">{results.length}</span>{' '}
              {results.length === 1 ? 'pet' : 'pets'} found
            </p>
            <Select
              aria-label="Sort pets"
              value={sort}
              onChange={(event) => setFilter('sort', event.target.value === 'newest' ? '' : event.target.value)}
              options={sortOptions}
              selectClassName="sm:w-52"
            />
          </div>

          {results.length > 0 ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {results.slice(0, visible).map(({ pet, km }) => (
                  <PetCard key={pet.id} pet={pet} distanceKm={km} />
                ))}
              </div>
              {visible < results.length && (
                <div className="mt-8 text-center">
                  <Button variant="outline" size="lg" onClick={() => setVisible((count) => count + PAGE_SIZE)}>
                    Show more pets
                  </Button>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon={PawPrint}
              title="No pets match your filters"
              description="Try removing a filter or searching with a different keyword."
            >
              <Button onClick={resetFilters}>Clear all filters</Button>
            </EmptyState>
          )}
        </section>
      </div>
    </div>
  );
}
