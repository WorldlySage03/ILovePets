import { Link } from 'react-router-dom';
import { formatPrice } from '../data/pets';

export default function PetCard({ pet, isFavorite, onToggleFavorite }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
      {/* placeholder until real photos are uploaded */}
      <Link to={`/pets/${pet.id}`} className="flex h-40 items-center justify-center bg-slate-100 text-sm text-slate-400">
        {pet.species}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-slate-900">{pet.name}</h3>
            <p className="text-sm text-slate-500">
              {pet.breed} &middot; {pet.age}
            </p>
          </div>
          <span
            className={
              'rounded px-2 py-0.5 text-xs font-medium ' +
              (pet.type === 'adoption' ? 'bg-primary-100 text-primary-800' : 'bg-sky-100 text-sky-800')
            }
          >
            {pet.type === 'adoption' ? 'Adoption' : 'For Sale'}
          </span>
        </div>

        <p className="mt-2 text-sm text-slate-500">{pet.city}</p>

        <div className="mt-2 flex flex-wrap gap-1">
          {pet.medical.map((tag) => (
            <span key={tag} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="font-semibold text-slate-900">{formatPrice(pet)}</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onToggleFavorite(pet.id)}
              className={
                'rounded-md border px-2 py-1 text-xs ' +
                (isFavorite
                  ? 'border-red-300 bg-red-50 text-red-700'
                  : 'border-slate-300 text-slate-600 hover:bg-slate-50')
              }
            >
              {isFavorite ? 'Saved' : 'Save'}
            </button>
            <Link to={`/pets/${pet.id}`} className="text-sm font-medium text-primary-700 hover:underline">
              Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
