import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Eye, MapPin, Phone, Search, ShieldCheck, Sparkles, User } from 'lucide-react';
import ListingTypeBadge from '@/components/pets/ListingTypeBadge';
import { AvailabilityBadge, ModerationBadge } from '@/components/pets/ListingStatusBadges';
import PetImage from '@/components/pets/PetImage';
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  Input,
  Modal,
  PageHeader,
  SegmentedControl,
  TBody,
  THead,
  Table,
  TableSkeleton,
  Td,
  Th,
} from '@/components/ui';
import { usePets } from '@/context/PetsContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { LISTING_TYPES, MODERATION } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { formatAge, formatDate, formatDateTime, formatPrice } from '@/utils/format';

export default function AdminListingsPage() {
  useDocumentTitle('Moderate listings');
  const { pets, loading: petsLoading, fetchAdminPets, setModeration, deletePet } = usePets();
  const toast = useToast();
  const [tab, setTab] = useState(MODERATION.PENDING);
  const [query, setQuery] = useState('');
  const [selectedPet, setSelectedPet] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [busyAction, setBusyAction] = useState('');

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
    setBusyAction(`${pet.id}:${status}`);
    try {
      await setModeration(pet.id, status);
      toast.success(
        status === MODERATION.APPROVED ? `${pet.name} approved and live.` : `${pet.name} hidden from the public.`
      );
      if (selectedPet?.id === pet.id) {
        setSelectedPet(null);
      }
    } catch {
      toast.error('Could not update listing. Please try again.');
    } finally {
      setBusyAction('');
    }
  }

  async function handleDelete() {
    if (!toDelete) return;
    setBusyAction(`${toDelete.id}:delete`);
    try {
      await deletePet(toDelete.id);
      toast.success(`${toDelete.name} was deleted.`);
      if (selectedPet?.id === toDelete.id) {
        setSelectedPet(null);
      }
    } catch {
      toast.error('Could not delete listing. Please try again.');
    } finally {
      setBusyAction('');
      setToDelete(null);
    }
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

      {petsLoading && pets.length === 0 ? (
        <TableSkeleton rows={5} columns={7} />
      ) : visible.length === 0 ? (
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
                <Td className="whitespace-nowrap">{pet.sellerName}</Td>
                <Td className="whitespace-nowrap">
                  <ListingTypeBadge type={pet.listingType} />
                </Td>
                <Td className="whitespace-nowrap">{pet.listingType === LISTING_TYPES.SALE ? formatPrice(pet.price) : 'Free'}</Td>
                <Td>
                  <div className="flex max-w-xs flex-col items-start gap-1">
                    <ModerationBadge status={pet.moderationStatus} />
                    {pet.availability !== 'available' && <AvailabilityBadge status={pet.availability} />}
                    {pet.aiReview?.status && (
                      <div className="mt-0.5 space-y-0.5">
                        <Badge
                          tone={
                            pet.aiReview.status === 'approved'
                              ? 'green'
                              : pet.aiReview.status === 'flagged'
                                ? 'amber'
                                : 'neutral'
                          }
                        >
                          {pet.aiReview.status === 'approved'
                            ? `AI verified${pet.aiReview.confidence ? ` (${Math.round(pet.aiReview.confidence * 100)}%)` : ''}`
                            : pet.aiReview.status === 'flagged'
                              ? 'AI flagged'
                              : 'AI fallback'}
                        </Badge>
                        {pet.aiReview.reason && (
                          <p className="text-xs leading-snug text-slate-600">{pet.aiReview.reason}</p>
                        )}
                      </div>
                    )}
                  </div>
                </Td>
                <Td className="whitespace-nowrap">{formatDate(pet.createdAt)}</Td>
                <Td>
                  <div className="flex min-w-[14rem] flex-wrap justify-end gap-2">
                    <Button size="sm" variant="outline" onClick={() => setSelectedPet(pet)}>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Details
                    </Button>
                    {pet.moderationStatus !== MODERATION.APPROVED && (
                      <Button
                        size="sm"
                        loading={busyAction === `${pet.id}:${MODERATION.APPROVED}`}
                        loadingText={pet.moderationStatus === MODERATION.HIDDEN ? 'Restoring…' : 'Approving…'}
                        disabled={Boolean(busyAction)}
                        onClick={() => decide(pet, MODERATION.APPROVED)}
                      >
                        {pet.moderationStatus === MODERATION.HIDDEN ? 'Restore' : 'Approve'}
                      </Button>
                    )}
                    {pet.moderationStatus !== MODERATION.HIDDEN && (
                      <Button
                        size="sm"
                        variant="outline"
                        loading={busyAction === `${pet.id}:${MODERATION.HIDDEN}`}
                        loadingText="Hiding…"
                        disabled={Boolean(busyAction)}
                        onClick={() => decide(pet, MODERATION.HIDDEN)}
                      >
                        Hide
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="dangerOutline"
                      disabled={Boolean(busyAction)}
                      onClick={() => setToDelete(pet)}
                    >
                      Delete
                    </Button>
                  </div>
                </Td>
              </tr>
            ))}
          </TBody>
        </Table>
      )}

      <Modal
        open={Boolean(selectedPet)}
        onClose={() => setSelectedPet(null)}
        title={selectedPet ? selectedPet.name : 'Listing details'}
        description={
          selectedPet
            ? `${selectedPet.species}${selectedPet.breed ? ` · ${selectedPet.breed}` : ''} · Listed ${formatDateTime(selectedPet.createdAt)}`
            : ''
        }
        size="lg"
        footer={
          selectedPet && (
            <>
              <Button variant="outline" onClick={() => setSelectedPet(null)}>
                Close
              </Button>
              <Button
                size="sm"
                variant="dangerOutline"
                onClick={() => {
                  const target = selectedPet;
                  setSelectedPet(null);
                  setToDelete(target);
                }}
              >
                Delete
              </Button>
              {selectedPet.moderationStatus !== MODERATION.HIDDEN && (
                <Button
                  variant="outline"
                  loading={busyAction === `${selectedPet.id}:${MODERATION.HIDDEN}`}
                  loadingText="Hiding…"
                  disabled={Boolean(busyAction)}
                  onClick={() => decide(selectedPet, MODERATION.HIDDEN)}
                >
                  Hide listing
                </Button>
              )}
              {selectedPet.moderationStatus !== MODERATION.APPROVED && (
                <Button
                  loading={busyAction === `${selectedPet.id}:${MODERATION.APPROVED}`}
                  loadingText={selectedPet.moderationStatus === MODERATION.HIDDEN ? 'Restoring…' : 'Approving…'}
                  disabled={Boolean(busyAction)}
                  onClick={() => decide(selectedPet, MODERATION.APPROVED)}
                >
                  {selectedPet.moderationStatus === MODERATION.HIDDEN ? 'Restore listing' : 'Approve listing'}
                </Button>
              )}
            </>
          )
        }
      >
        {selectedPet && (
          <div className="space-y-5">
            {/* Status & price header */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <ListingTypeBadge type={selectedPet.listingType} />
                <ModerationBadge status={selectedPet.moderationStatus} />
                <AvailabilityBadge status={selectedPet.availability} />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-base font-bold text-slate-900">
                  {selectedPet.listingType === LISTING_TYPES.SALE ? formatPrice(selectedPet.price) : 'Free adoption'}
                </span>
                <Link
                  to={ROUTES.petDetails(selectedPet.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary-700 hover:underline"
                >
                  Open page
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Photos */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Photos ({selectedPet.photos?.length ?? 0})
              </h3>
              {selectedPet.photos?.length > 0 ? (
                <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {selectedPet.photos.map((url, idx) => (
                    <button
                      key={`${selectedPet.id}-photo-${idx}`}
                      type="button"
                      onClick={() => setPreviewUrl(url)}
                      className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100 hover:border-primary-500"
                    >
                      <img
                        src={url}
                        alt={`${selectedPet.name} photo ${idx + 1}`}
                        className="h-32 w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-2 rounded-lg border border-dashed border-slate-200 px-3 py-4 text-center text-sm text-slate-500">
                  No photos uploaded for this listing.
                </p>
              )}
            </div>

            {/* AI Verification details */}
            {selectedPet.aiReview?.status && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <Sparkles className="h-4 w-4 text-primary-700" aria-hidden="true" />
                    AI Review Summary
                  </span>
                  <Badge
                    tone={
                      selectedPet.aiReview.status === 'approved'
                        ? 'green'
                        : selectedPet.aiReview.status === 'flagged'
                          ? 'amber'
                          : 'neutral'
                    }
                  >
                    {selectedPet.aiReview.status === 'approved'
                      ? `AI verified${selectedPet.aiReview.confidence ? ` (${Math.round(selectedPet.aiReview.confidence * 100)}%)` : ''}`
                      : selectedPet.aiReview.status === 'flagged'
                        ? 'AI flagged'
                        : 'AI fallback'}
                  </Badge>
                </div>
                {selectedPet.aiReview.reason && (
                  <p className="mt-2 text-sm text-slate-700">{selectedPet.aiReview.reason}</p>
                )}
                {selectedPet.aiReview.flags?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selectedPet.aiReview.flags.map((flag) => (
                      <Badge key={flag} tone="amber">
                        {flag.replace(/_/g, ' ')}
                      </Badge>
                    ))}
                  </div>
                )}
                {(selectedPet.aiReview.provider || selectedPet.aiReview.model) && (
                  <p className="mt-2 text-xs text-slate-500">
                    Checked by {selectedPet.aiReview.provider}
                    {selectedPet.aiReview.model ? ` (${selectedPet.aiReview.model})` : ''}
                    {selectedPet.aiReview.reviewedAt ? ` · ${formatDateTime(selectedPet.aiReview.reviewedAt)}` : ''}
                  </p>
                )}
              </div>
            )}

            {/* Pet facts */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pet information</h3>
              <dl className="mt-2 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 p-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-slate-500">Species</dt>
                  <dd className="font-medium text-slate-900">{selectedPet.species || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Breed</dt>
                  <dd className="font-medium text-slate-900">{selectedPet.breed || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Age</dt>
                  <dd className="font-medium text-slate-900">{formatAge(selectedPet.ageMonths)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Gender</dt>
                  <dd className="font-medium text-slate-900">{selectedPet.gender || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Size</dt>
                  <dd className="font-medium capitalize text-slate-900">{selectedPet.size || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Location</dt>
                  <dd className="inline-flex items-center gap-1 font-medium text-slate-900">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span>{[selectedPet.area, selectedPet.city].filter(Boolean).join(', ') || '—'}</span>
                  </dd>
                </div>
              </dl>
            </div>

            {/* Medical records */}
            {selectedPet.medicalRecords?.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Medical records</h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedPet.medicalRecords.map((record) => (
                    <Badge key={record} tone="blue">
                      {record}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Description</h3>
              <p className="mt-2 whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                {selectedPet.description || 'No description provided.'}
              </p>
            </div>

            {/* Seller / poster information */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Posted by</h3>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 text-sm">
                <div className="space-y-1">
                  <p className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                    <User className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>{selectedPet.sellerName}</span>
                    {selectedPet.sellerRole && <Badge tone="neutral">{selectedPet.sellerRole}</Badge>}
                    {selectedPet.sellerIsActive === false && <Badge tone="red">Suspended</Badge>}
                  </p>
                  {selectedPet.sellerEmail && <p className="text-xs text-slate-500">{selectedPet.sellerEmail}</p>}
                </div>
                {selectedPet.sellerPhone && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700">
                    <Phone className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {selectedPet.sellerPhone}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(previewUrl)}
        onClose={() => setPreviewUrl('')}
        title="Listing photo"
        size="lg"
      >
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Full listing preview"
            className="max-h-[70vh] w-full rounded-lg object-contain"
          />
        )}
      </Modal>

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
