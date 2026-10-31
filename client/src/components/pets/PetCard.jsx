import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import FavoriteButton from './FavoriteButton';
import ListingTypeBadge from './ListingTypeBadge';
import MedicalTags from './MedicalTags';
import PetImage from './PetImage';
import { LISTING_TYPES } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { formatAge, formatPrice } from '@/utils/format';
import { formatDistance } from '@/utils/geo';

// Listing card used in every pet grid. `distanceKm` is optional ("near me").
export default function PetCard({ pet, distanceKm }) {
  const isSale = pet.listingType === LISTING_TYPES.SALE;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white hover:border-slate-300">
      <div className="relative">
        <Link to={ROUTES.petDetails(pet.id)} className="block" aria-label={`View ${pet.name}`}>
          <PetImage pet={pet} className="aspect-[4/3]" />
        </Link>
        <div className="absolute left-3 top-3">
          <ListingTypeBadge type={pet.listingType} />
        </div>
        <FavoriteButton petId={pet.id} className="absolute right-3 top-3" />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-slate-900">
              <Link to={ROUTES.petDetails(pet.id)}>{pet.name}</Link>
            </h3>
            <p className="truncate text-sm text-slate-500">
              {pet.breed} · {pet.gender} · {formatAge(pet.ageMonths)}
            </p>
          </div>
          <p className="shrink-0 text-base font-bold text-slate-900">{isSale ? formatPrice(pet.price) : 'Free'}</p>
        </div>

        <p className="flex items-center gap-1 text-sm text-slate-500">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {pet.area}, {pet.city}
            {distanceKm !== null && distanceKm !== undefined && ` · ${formatDistance(distanceKm)} away`}
          </span>
        </p>

        <MedicalTags tags={pet.medicalRecords} limit={3} />
      </div>
    </article>
  );
}
