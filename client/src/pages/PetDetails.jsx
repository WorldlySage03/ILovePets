import { Link, useParams } from 'react-router-dom';
import { pets, formatPrice } from '../data/pets';

export default function PetDetails({ favorites, onToggleFavorite }) {
  const { id } = useParams();
  const pet = pets.find((p) => p.id === Number(id));

  if (!pet) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-slate-900">Pet not found</h1>
        <Link to="/pets" className="mt-3 inline-block text-primary-700 hover:underline">
          Back to listings
        </Link>
      </div>
    );
  }

  const isFavorite = favorites.includes(pet.id);
  const message =
    pet.type === 'adoption'
      ? `Hello, I am interested in adopting ${pet.name} on ILovePets.`
      : `Hello, I am interested in buying ${pet.name} on ILovePets.`;
  const whatsappUrl = `https://wa.me/${pet.seller.phone}?text=${encodeURIComponent(message)}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/pets" className="text-sm text-slate-600 hover:text-slate-900">
        &larr; Back to listings
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        {/* left column */}
        <div className="space-y-6 lg:col-span-2">
          <div className="flex h-72 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-400 sm:h-96">
            {pet.species} photo
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-slate-900">About</h2>
            <p className="mt-2 text-sm text-slate-700">{pet.description}</p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-slate-900">Details</h2>
            <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-slate-500">Species</dt>
                <dd className="font-medium text-slate-900">{pet.species}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Breed</dt>
                <dd className="font-medium text-slate-900">{pet.breed}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Age</dt>
                <dd className="font-medium text-slate-900">{pet.age}</dd>
              </div>
              <div>
                <dt className="text-slate-500">City</dt>
                <dd className="font-medium text-slate-900">{pet.city}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-slate-900">Medical records</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {pet.medical.map((tag) => (
                <span key={tag} className="rounded bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* right column */}
        <div className="space-y-6">
          <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between">
              <h1 className="text-2xl font-semibold text-slate-900">{pet.name}</h1>
              <span
                className={
                  'rounded px-2 py-0.5 text-xs font-medium ' +
                  (pet.type === 'adoption' ? 'bg-primary-100 text-primary-800' : 'bg-sky-100 text-sky-800')
                }
              >
                {pet.type === 'adoption' ? 'Adoption' : 'For Sale'}
              </span>
            </div>

            <p className="text-2xl font-semibold text-slate-900">{formatPrice(pet)}</p>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="block rounded-md bg-primary-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-primary-700"
            >
              {pet.type === 'adoption' ? 'Message on WhatsApp to adopt' : 'Contact seller on WhatsApp'}
            </a>

            {pet.type === 'sale' && (
              <a
                href={`tel:+${pet.seller.phone}`}
                className="block rounded-md border border-slate-300 px-4 py-2 text-center text-sm text-slate-700 hover:bg-slate-50"
              >
                Call seller
              </a>
            )}

            <button
              onClick={() => onToggleFavorite(pet.id)}
              className="block w-full rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              {isFavorite ? 'Remove from favorites' : 'Save to favorites'}
            </button>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-slate-900">
              {pet.type === 'adoption' ? 'Shelter' : 'Seller'}
            </h2>
            <p className="mt-2 text-sm text-slate-700">{pet.seller.name}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
