import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CirclePlus, PawPrint } from 'lucide-react';
import ListingTypeBadge from '@/components/pets/ListingTypeBadge';
import { AvailabilityBadge, ModerationBadge } from '@/components/pets/ListingStatusBadges';
import PetImage from '@/components/pets/PetImage';
import {
  Button,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  SegmentedControl,
  TBody,
  THead,
  Table,
  TableSkeleton,
  Td,
  Th,
} from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { usePets } from '@/context/PetsContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { AVAILABILITY, LISTING_TYPES, MODERATION } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { formatPrice } from '@/utils/format';

export default function SellerListingsPage() {
  useDocumentTitle('My listings');
  const { user } = useAuth();
  const { pets, fetchMyPets, deletePet, setAvailability } = usePets();
  const toast = useToast();
  const [filter, setFilter] = useState('all');
  const [toDelete, setToDelete] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyPets().finally(() => setLoading(false));
  }, [fetchMyPets]);

  const mine = pets
    .filter((pet) => pet.sellerId === user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const count = (status) => mine.filter((pet) => pet.moderationStatus === status).length;
  const visible = filter === 'all' ? mine : mine.filter((pet) => pet.moderationStatus === filter);

  const options = [
    { value: 'all', label: `All (${mine.length})` },
    { value: MODERATION.PENDING, label: `Awaiting (${count(MODERATION.PENDING)})` },
    { value: MODERATION.APPROVED, label: `Approved (${count(MODERATION.APPROVED)})` },
    { value: MODERATION.HIDDEN, label: `Hidden (${count(MODERATION.HIDDEN)})` },
  ];

  async function handleMarkPlaced(pet) {
    const next = pet.listingType === LISTING_TYPES.ADOPTION ? AVAILABILITY.ADOPTED : AVAILABILITY.SOLD;
    try {
      await setAvailability(pet.id, next);
      toast.success(`${pet.name} was marked as ${next}.`);
    } catch {
      toast.error('Could not update availability. Please try again.');
    }
  }

  async function handleDelete() {
    try {
      await deletePet(toDelete.id);
      toast.success(`${toDelete.name} was deleted.`);
    } catch {
      toast.error('Could not delete listing. Please try again.');
    }
    setToDelete(null);
  }

  return (
    <>
      <PageHeader
        title="My listings"
        description="Listings are checked automatically by AI; flagged or uncertain posts wait for admin review."
        actions={
          <Button to={ROUTES.seller.newListing}>
            <CirclePlus className="h-4 w-4" aria-hidden="true" />
            Add listing
          </Button>
        }
      />

      {loading ? (
        <TableSkeleton rows={4} columns={6} />
      ) : mine.length === 0 ? (
        <EmptyState icon={PawPrint} title="You have no listings yet" description="Add a pet to start receiving requests.">
          <Button to={ROUTES.seller.newListing}>Add listing</Button>
        </EmptyState>
      ) : (
        <>
          <SegmentedControl ariaLabel="Filter listings" options={options} value={filter} onChange={setFilter} className="mb-4" />

          {visible.length === 0 ? (
            <EmptyState title="Nothing in this view" description="Try another filter." />
          ) : (
            <Table>
              <THead>
                <Th>Pet</Th>
                <Th>Type</Th>
                <Th>Price</Th>
                <Th>Review</Th>
                <Th>Availability</Th>
                <Th className="text-right">Actions</Th>
              </THead>
              <TBody>
                {visible.map((pet) => {
                  const canMark =
                    pet.moderationStatus === MODERATION.APPROVED && pet.availability === AVAILABILITY.AVAILABLE;
                  return (
                    <tr key={pet.id}>
                      <Td>
                        <div className="flex min-w-[13rem] items-center gap-3">
                          <PetImage pet={pet} className="h-12 w-12 shrink-0 rounded-lg" iconClassName="h-6 w-6" />
                          <div className="min-w-0 flex-1">
                            <Link to={ROUTES.petDetails(pet.id)} className="block truncate font-semibold text-slate-900 hover:text-primary-700">
                              {pet.name}
                            </Link>
                            <p className="truncate text-xs text-slate-500">
                              {pet.breed} · {pet.city}
                            </p>
                          </div>
                        </div>
                      </Td>
                      <Td className="whitespace-nowrap">
                        <ListingTypeBadge type={pet.listingType} />
                      </Td>
                      <Td className="whitespace-nowrap">
                        {pet.listingType === LISTING_TYPES.SALE ? formatPrice(pet.price) : 'Free'}
                      </Td>
                      <Td>
                        <div className="flex max-w-[220px] flex-col items-start gap-1">
                          <ModerationBadge status={pet.moderationStatus} />
                          {pet.aiReview?.status === 'approved' && pet.moderationStatus === MODERATION.APPROVED && (
                            <span className="text-[11px] font-medium text-emerald-700">Verified by AI</span>
                          )}
                          {pet.aiReview?.status === 'flagged' && pet.moderationStatus === MODERATION.PENDING && (
                            <span className="text-[11px] leading-snug text-amber-700">
                              Held for admin review{pet.aiReview.reason ? `: ${pet.aiReview.reason}` : ''}
                            </span>
                          )}
                        </div>
                      </Td>
                      <Td>
                        <AvailabilityBadge status={pet.availability} />
                      </Td>
                      <Td>
                        <div className="flex flex-wrap justify-end gap-2">
                          {canMark && (
                            <Button size="sm" variant="outline" onClick={() => handleMarkPlaced(pet)}>
                              {pet.listingType === LISTING_TYPES.ADOPTION ? 'Mark adopted' : 'Mark sold'}
                            </Button>
                          )}
                          <Button size="sm" variant="outline" to={ROUTES.seller.editListing(pet.id)}>
                            Edit
                          </Button>
                          <Button size="sm" variant="dangerOutline" onClick={() => setToDelete(pet)}>
                            Delete
                          </Button>
                        </div>
                      </Td>
                    </tr>
                  );
                })}
              </TBody>
            </Table>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this listing?"
        message={toDelete ? `${toDelete.name} will be removed permanently. This cannot be undone.` : ''}
        confirmLabel="Delete listing"
        danger
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
