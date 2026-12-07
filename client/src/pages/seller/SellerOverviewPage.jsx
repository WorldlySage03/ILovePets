import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CirclePlus, ClipboardList, Clock, PawPrint, ShieldCheck } from 'lucide-react';
import { AvailabilityBadge, ModerationBadge } from '@/components/pets/ListingStatusBadges';
import PetImage from '@/components/pets/PetImage';
import RequestStatusBadge from '@/components/pets/RequestStatusBadge';
import { Button, EmptyState, PageHeader, StatCard } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { usePets } from '@/context/PetsContext';
import { useRequests } from '@/context/RequestsContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { AVAILABILITY, MODERATION, REQUEST_STATUS } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { firstName, timeAgo } from '@/utils/format';

export default function SellerOverviewPage() {
  useDocumentTitle('Seller dashboard');
  const { user } = useAuth();
  const { pets, fetchMyPets } = usePets();
  const { requests, fetchReceived } = useRequests();

  useEffect(() => {
    fetchMyPets().catch(() => {});
    fetchReceived().catch(() => {});
  }, [fetchMyPets, fetchReceived]);

  const myPets = pets.filter((pet) => pet.sellerId === user.id);
  const myRequests = requests.filter((item) => item.sellerId === user.id);

  const live = myPets.filter(
    (pet) => pet.moderationStatus === MODERATION.APPROVED && pet.availability === AVAILABILITY.AVAILABLE
  ).length;
  const awaiting = myPets.filter((pet) => pet.moderationStatus === MODERATION.PENDING).length;
  const placed = myPets.filter((pet) => pet.availability !== AVAILABILITY.AVAILABLE).length;
  const pendingRequests = myRequests.filter((item) => item.status === REQUEST_STATUS.PENDING);

  return (
    <>
      <PageHeader
        title={`Hello, ${firstName(user.name)}`}
        description="Manage your listings and the requests people send you."
        actions={
          <Button to={ROUTES.seller.newListing}>
            <CirclePlus className="h-4 w-4" aria-hidden="true" />
            Add listing
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Live listings" value={live} icon={ShieldCheck} tone="green" to={ROUTES.seller.listings} />
        <StatCard label="Awaiting approval" value={awaiting} icon={Clock} tone="amber" to={ROUTES.seller.listings} />
        <StatCard
          label="Requests to answer"
          value={pendingRequests.length}
          icon={ClipboardList}
          tone="blue"
          to={ROUTES.seller.requests}
        />
        <StatCard label="Adopted or sold" value={placed} icon={PawPrint} tone="slate" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Requests waiting for you</h2>
            <Link to={ROUTES.seller.requests} className="text-sm font-medium text-primary-700 hover:underline">
              View all
            </Link>
          </div>
          {pendingRequests.length > 0 ? (
            <ul className="space-y-3">
              {pendingRequests.slice(0, 4).map((item) => (
                <li key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="min-w-0 truncate font-semibold text-slate-900">
                      {item.applicantName} <span className="font-normal text-slate-500">for</span> {item.petName}
                    </p>
                    <RequestStatusBadge status={item.status} />
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{item.message}</p>
                  <p className="mt-1 text-xs text-slate-500">{timeAgo(item.createdAt)}</p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={ClipboardList} title="No requests waiting" description="You are all caught up." />
          )}
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Your listings</h2>
            <Link to={ROUTES.seller.listings} className="text-sm font-medium text-primary-700 hover:underline">
              Manage
            </Link>
          </div>
          {myPets.length > 0 ? (
            <ul className="space-y-3">
              {myPets.slice(0, 5).map((pet) => (
                <li key={pet.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
                  <PetImage pet={pet} className="h-12 w-12 shrink-0 rounded-lg" iconClassName="h-6 w-6" />
                  <div className="min-w-0 flex-1">
                    <Link to={ROUTES.petDetails(pet.id)} className="block truncate font-semibold text-slate-900 hover:text-primary-700">
                      {pet.name}
                    </Link>
                    <p className="truncate text-xs text-slate-500">
                      {pet.breed} · {pet.city}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <ModerationBadge status={pet.moderationStatus} />
                    {pet.availability !== AVAILABILITY.AVAILABLE && <AvailabilityBadge status={pet.availability} />}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={PawPrint} title="No listings yet" description="Add your first pet to get started.">
              <Button to={ROUTES.seller.newListing}>Add listing</Button>
            </EmptyState>
          )}
          <p className="mt-3 text-xs text-slate-500">New and edited listings are reviewed by an admin before they appear publicly.</p>
        </section>
      </div>
    </>
  );
}
