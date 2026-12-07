import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShieldCheck } from 'lucide-react';
import ListingTypeBadge from '@/components/pets/ListingTypeBadge';
import { AvailabilityBadge, ModerationBadge } from '@/components/pets/ListingStatusBadges';
import PetImage from '@/components/pets/PetImage';
import {
  Button,
  ConfirmDialog,
  EmptyState,
  Input,
  PageHeader,
  SegmentedControl,
  TBody,
  THead,
  Table,
  Td,
  Th,
} from '@/components/ui';
import { usePets } from '@/context/PetsContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { LISTING_TYPES, MODERATION } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { formatDate, formatPrice } from '@/utils/format';

export default function AdminListingsPage() {
  useDocumentTitle('Moderate listings');
  const { pets, fetchAdminPets, setModeration, deletePet } = usePets();
  const toast = useToast();
  const [tab, setTab] = useState(MODERATION.PENDING);
  const [query, setQuery] = useState('');
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    fetchAdminPets().catch(() => {});
  }, [fetchAdminPets]);

  const count = (status) => pets.filter((pet) => pet.moderationStatus === status).length;
  const term = query.trim().toLowerCase();

  const visible = pets
    .filter((pet) => tab === 'all' || pet.moderationStatus === tab)
    .filter((pet) => !term || `${pet.name} ${pet.breed} ${pet.sellerName} ${pet.city}`.toLowerCase().includes(term))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const options = [
    { value: MODERATION.PENDING, label: `Pending (${count(MODERATION.PENDING)})` },
    { value: MODERATION.APPROVED, label: `Approved (${count(MODERATION.APPROVED)})` },
    { value: MODERATION.HIDDEN, label: `Hidden (${count(MODERATION.HIDDEN)})` },
    { value: 'all', label: `All (${pets.length})` },
  ];

  async function decide(pet, status) {
    try {
      await setModeration(pet.id, status);
      toast.success(
        status === MODERATION.APPROVED ? `${pet.name} approved and live.` : `${pet.name} hidden from the public.`
      );
    } catch {
      toast.error('Could not update listing. Please try again.');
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
        title="Listings"
        description="Approve new listings, hide anything suspicious and delete spam. Only approved listings are public."
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SegmentedControl ariaLabel="Filter listings" options={options} value={tab} onChange={setTab} />
        <div className="relative lg:w-72">
          <Input
            type="search"
            aria-label="Search listings"
            placeholder="Search name, breed, seller, city"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            inputClassName="pl-9"
          />
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="No listings here" description="Nothing matches this view." />
      ) : (
        <Table>
          <THead>
            <Th>Pet</Th>
            <Th>Seller</Th>
            <Th>Type</Th>
            <Th>Price</Th>
            <Th>Status</Th>
            <Th>Listed</Th>
            <Th className="text-right">Actions</Th>
          </THead>
          <TBody>
            {visible.map((pet) => (
              <tr key={pet.id}>
                <Td>
                  <div className="flex items-center gap-3">
                    <PetImage pet={pet} className="h-12 w-12 shrink-0 rounded-lg" iconClassName="h-6 w-6" />
                    <div className="min-w-0">
                      <Link to={ROUTES.petDetails(pet.id)} className="block font-semibold text-slate-900 hover:text-primary-700">
                        {pet.name}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {pet.breed} · {pet.city}
                      </p>
                    </div>
                  </div>
                </Td>
                <Td className="whitespace-nowrap">{pet.sellerName}</Td>
                <Td>
                  <ListingTypeBadge type={pet.listingType} />
                </Td>
                <Td className="whitespace-nowrap">{pet.listingType === LISTING_TYPES.SALE ? formatPrice(pet.price) : 'Free'}</Td>
                <Td>
                  <div className="flex flex-col items-start gap-1">
                    <ModerationBadge status={pet.moderationStatus} />
                    {pet.availability !== 'available' && <AvailabilityBadge status={pet.availability} />}
                  </div>
                </Td>
                <Td className="whitespace-nowrap">{formatDate(pet.createdAt)}</Td>
                <Td>
                  <div className="flex flex-wrap justify-end gap-2">
                    {pet.moderationStatus !== MODERATION.APPROVED && (
                      <Button size="sm" onClick={() => decide(pet, MODERATION.APPROVED)}>
                        {pet.moderationStatus === MODERATION.HIDDEN ? 'Restore' : 'Approve'}
                      </Button>
                    )}
                    {pet.moderationStatus !== MODERATION.HIDDEN && (
                      <Button size="sm" variant="outline" onClick={() => decide(pet, MODERATION.HIDDEN)}>
                        Hide
                      </Button>
                    )}
                    <Button size="sm" variant="dangerOutline" onClick={() => setToDelete(pet)}>
                      Delete
                    </Button>
                  </div>
                </Td>
              </tr>
            ))}
          </TBody>
        </Table>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this listing?"
        message={toDelete ? `${toDelete.name} by ${toDelete.sellerName} will be removed permanently.` : ''}
        confirmLabel="Delete listing"
        danger
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
