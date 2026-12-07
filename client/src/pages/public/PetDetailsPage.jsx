import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CircleAlert, ClipboardList, ExternalLink, Flag, MapPin, MessageCircle, MessageSquare, Phone, ShieldCheck } from 'lucide-react';
import ReportUserModal from '@/components/common/ReportUserModal';
import FavoriteButton from '@/components/pets/FavoriteButton';
import GeoapifyMap from '@/components/maps/GeoapifyMap';
import ListingTypeBadge from '@/components/pets/ListingTypeBadge';
import MedicalTags from '@/components/pets/MedicalTags';
import PetCard from '@/components/pets/PetCard';
import PetImage from '@/components/pets/PetImage';
import RequestPetModal from '@/components/pets/RequestPetModal';
import { Avatar, Badge, Button, Card, EmptyState, PageLoader } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useMessages } from '@/context/MessagesContext';
import { usePets } from '@/context/PetsContext';
import { useRequests } from '@/context/RequestsContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { getAreaCoords } from '@/data/locations';
import { AVAILABILITY, AVAILABILITY_LABELS, LISTING_TYPES, MODERATION, MODERATION_LABELS, ROLES } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { cn } from '@/utils/cn';
import { mapsLink, telLink, whatsappLink } from '@/utils/contact';
import { formatAge, formatDate, formatPrice } from '@/utils/format';

export default function PetDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { openConversation } = useMessages();
  const { getPet, publicPets, loading: petsLoading } = usePets();
  const { hasPendingRequest } = useRequests();
  const toast = useToast();
  const [photoIndex, setPhotoIndex] = useState(0);
  const [requestOpen, setRequestOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [pet, setPet] = useState(null);
  const [petLoading, setPetLoading] = useState(true);
  const [alreadyRequested, setAlreadyRequested] = useState(false);
  const [startingChat, setStartingChat] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setPetLoading(true);
      try {
        const data = await getPet(id);
        if (!cancelled) setPet(data);
        if (user && data && !cancelled) {
          const pending = await hasPendingRequest(data.id, user.id);
          setAlreadyRequested(pending);
        }
      } catch {
        if (!cancelled) setPet(null);
      } finally {
        if (!cancelled) setPetLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id, getPet, user, hasPendingRequest]);

  useDocumentTitle(pet?.name || 'Pet');

  if (petLoading) {
    return (
      <PageLoader
        title="Loading pet profile…"
        subtitle="Fetching photos, medical records, and seller details."
      />
    );
  }

  // Unapproved listings are only visible to their owner and admins.
  const canView =
    pet && (pet.moderationStatus === MODERATION.APPROVED || user?.id === pet.sellerId || user?.role === ROLES.ADMIN);

  if (!canView) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Pet not found" description="This listing does not exist or is no longer available.">
          <Button to={ROUTES.pets}>Browse pets</Button>
        </EmptyState>
      </div>
    );
  }

  const isSale = pet.listingType === LISTING_TYPES.SALE;
  const isAvailable = pet.availability === AVAILABILITY.AVAILABLE;
  const similar = publicPets.filter((item) => item.species === pet.species && item.id !== pet.id).slice(0, 3);

  const whatsappMessage = `Hello ${pet.sellerName}, I am interested in ${pet.name} (${
    isSale ? formatPrice(pet.price) : 'adoption'
  }) that I saw on ILovePets.`;

  const facts = [
    { label: 'Species', value: pet.species },
    { label: 'Breed', value: pet.breed },
    { label: 'Gender', value: pet.gender },
    { label: 'Age', value: formatAge(pet.ageMonths) },
    { label: 'Location', value: `${pet.area}, ${pet.city}` },
    { label: 'Listed', value: formatDate(pet.createdAt) },
  ];

  async function handleRequest() {
    if (!user) {
      toast.info('Log in to send a request.');
      navigate(ROUTES.login, { state: { from: location } });
      return;
    }
    if (user.role !== ROLES.BUYER) {
      toast.info('Only adopter / buyer accounts can send requests.');
      return;
    }
    setRequestOpen(true);
  }

  async function handleStartChat() {
    if (!user) {
      toast.info('Log in to chat with the seller.');
      navigate(ROUTES.login, { state: { from: location } });
      return;
    }
    if (user.role === ROLES.ADMIN) {
      toast.info('Only buyer and seller accounts can use pet chat.');
      return;
    }
    if (user.id === pet.sellerId) {
      toast.info('This is your own listing.');
      return;
    }
    setStartingChat(true);
    try {
      const conv = await openConversation({ petId: pet.id });
      if (conv?.id) {
        navigate(ROUTES.conversation(conv.id));
      }
    } catch (err) {
      toast.error(err.message || 'Could not start chat.');
    } finally {
      setStartingChat(false);
    }
  }

  function handleReportSeller() {
    if (!user) {
      toast.info('Log in to report a listing or seller.');
      navigate(ROUTES.login, { state: { from: location } });
      return;
    }
    setReportOpen(true);
  }

  return (
    <div className="container-page py-8">
      <Link to={ROUTES.pets} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary-700">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to all pets
      </Link>

      {pet.moderationStatus !== MODERATION.APPROVED && (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>
            This listing is <strong>{MODERATION_LABELS[pet.moderationStatus].toLowerCase()}</strong>. Only you and
            admins can see it.
          </p>
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-8">
          <div>
            <PetImage pet={pet} index={photoIndex} className="aspect-[4/3] rounded-xl" iconClassName="h-24 w-24" />
            {(pet.photos?.length ?? 0) > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {pet.photos.map((photo, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setPhotoIndex(index)}
                    aria-label={`Show photo ${index + 1}`}
                    aria-pressed={index === photoIndex}
                    className={cn('overflow-hidden rounded-lg border-2', index === photoIndex ? 'border-primary-600' : 'border-transparent')}
                  >
                    <PetImage pet={pet} index={index} className="aspect-square" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <ListingTypeBadge type={pet.listingType} />
              {!isAvailable && <Badge tone="amber">{AVAILABILITY_LABELS[pet.availability]}</Badge>}
              {pet.moderationStatus === MODERATION.APPROVED && (
                <Badge tone="green">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Reviewed by admin
                </Badge>
              )}
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{pet.name}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-slate-600">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {pet.area}, {pet.city}
            </p>
          </div>

          <Card>
            <h2 className="text-lg font-semibold text-slate-900">About {pet.name}</h2>
            <p className="mt-3 whitespace-pre-line break-words text-slate-700">{pet.description}</p>
            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 sm:gap-x-6">
              {facts.map((fact) => (
                <div key={fact.label} className="min-w-0">
                  <dt className="text-sm text-slate-500">{fact.label}</dt>
                  <dd className="mt-0.5 break-words font-medium text-slate-900">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Medical records</h2>
            <div className="mt-3">
              <MedicalTags tags={pet.medicalRecords} />
            </div>
            <p className="mt-4 text-sm text-slate-500">
              Ask the seller to show the original vaccination card before you decide.
            </p>
          </Card>

          {(pet.coords || getAreaCoords(pet.city, pet.area)) && (() => {
            const mapCoords = pet.coords || getAreaCoords(pet.city, pet.area);
            function handleReportSeller() {
    if (!user) {
      toast.info('Log in to report a listing or seller.');
      navigate(ROUTES.login, { state: { from: location } });
      return;
    }
    setReportOpen(true);
  }

  return (
              <Card>
                <h2 className="text-lg font-semibold text-slate-900">Location</h2>
                <p className="mt-2 flex items-center gap-2 text-slate-700">
                  <MapPin className="h-4 w-4 text-primary-600" aria-hidden="true" />
                  {pet.area}, {pet.city}
                </p>
                <div className="mt-4">
                  <GeoapifyMap
                    zoom={14}
                    markers={[
                      {
                        id: pet.id,
                        lat: mapCoords.lat,
                        lng: mapCoords.lng,
                        title: pet.name,
                        subtitle: `${pet.area}, ${pet.city}`,
                        color: '#17695f',
                      },
                    ]}
                    className="h-56 w-full rounded-xl border border-slate-200"
                  />
                </div>
                <Button href={mapsLink(mapCoords)} variant="outline" className="mt-4">
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  Open in Google Maps
                </Button>
              </Card>
            );
          })()}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card>
            <p className="text-sm text-slate-500">{isSale ? 'Price' : 'Adoption fee'}</p>
            <p className="text-3xl font-bold text-slate-900">{isSale ? formatPrice(pet.price) : 'Free'}</p>

            {isAvailable ? (
              <div className="mt-5 space-y-3">
                {user?.id !== pet.sellerId && user?.role !== ROLES.ADMIN && (
                  <Button
                    size="lg"
                    className="w-full"
                    onClick={handleStartChat}
                    loading={startingChat}
                    loadingText="Opening chat…"
                  >
                    <MessageSquare className="h-5 w-5" aria-hidden="true" />
                    Chat with seller
                  </Button>
                )}
                <Button href={whatsappLink(pet.sellerPhone, whatsappMessage)} variant="outline" size="lg" className="w-full">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  {isSale ? 'Message seller on WhatsApp' : 'Start adoption on WhatsApp'}
                </Button>
                {isSale && (
                  <Button href={telLink(pet.sellerPhone)} variant="outline" size="lg" className="w-full">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                    Call seller
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full"
                  onClick={handleRequest}
                  disabled={alreadyRequested}
                >
                  <ClipboardList className="h-5 w-5" aria-hidden="true" />
                  {alreadyRequested ? 'Request sent' : isSale ? 'Send purchase request' : 'Send adoption request'}
                </Button>
                <FavoriteButton petId={pet.id} variant="button" className="w-full" />
              </div>
            ) : (
              <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                {pet.name} has already been {pet.availability}.
              </p>
            )}
          </Card>

          <Card>
            <div className="flex items-center gap-3">
              <Avatar name={pet.sellerName} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900">{pet.sellerName}</p>
                <p className="text-sm text-slate-500">Seller / shelter in {pet.city}</p>
              </div>
            </div>
            {user?.id !== pet.sellerId && (
              <button
                type="button"
                onClick={handleReportSeller}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:underline"
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                Report seller or listing
              </button>
            )}
          </Card>

          <Card className="bg-slate-50">
            <h2 className="text-sm font-semibold text-slate-900">Stay safe</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
              <li>Meet in a public place or visit the shelter.</li>
              <li>Check the pet&apos;s health and records first.</li>
              <li>Never send money before seeing the pet.</li>
            </ul>
          </Card>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            More {pet.species === 'Other' ? 'pets' : `${pet.species.toLowerCase()}s`} you may like
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((item) => (
              <PetCard key={item.id} pet={item} />
            ))}
          </div>
        </section>
      )}

      {user && <RequestPetModal pet={pet} open={requestOpen} onClose={() => setRequestOpen(false)} />}
      {user && (
        <ReportUserModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          reportedUserId={pet.sellerId}
          reportedUserName={pet.sellerName}
          context="listing"
          petId={pet.id}
          subjectLabel={`listing "${pet.name}"`}
        />
      )}
    </div>
  );
}
