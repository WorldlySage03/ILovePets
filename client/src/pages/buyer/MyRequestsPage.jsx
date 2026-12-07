import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardList, MessageCircle, MessageSquare } from 'lucide-react';
import ListingTypeBadge from '@/components/pets/ListingTypeBadge';
import RequestStatusBadge from '@/components/pets/RequestStatusBadge';
import { Button, Card, EmptyState, ListSkeleton, PageHeader } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useMessages } from '@/context/MessagesContext';
import { usePets } from '@/context/PetsContext';
import { useRequests } from '@/context/RequestsContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { REQUEST_STATUS } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { whatsappLink } from '@/utils/contact';
import { formatDate } from '@/utils/format';

export default function MyRequestsPage() {
  useDocumentTitle('My requests');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { openConversation } = useMessages();
  const { requests, loading: requestsLoading, fetchMine } = useRequests();
  const { getPet } = usePets();
  const toast = useToast();
  const [petCache, setPetCache] = useState({});
  const [petLoading, setPetLoading] = useState({});
  const [chattingId, setChattingId] = useState('');

  useEffect(() => {
    fetchMine();
  }, [fetchMine]);

  const mine = requests.filter((item) => item.applicantId === user.id);

  async function loadPet(petId) {
    if (petCache[petId]) return;
    setPetLoading((prev) => ({ ...prev, [petId]: true }));
    try {
      const pet = await getPet(petId);
      if (pet) setPetCache((prev) => ({ ...prev, [petId]: pet }));
    } catch {
      // ignore
    } finally {
      setPetLoading((prev) => { const next = { ...prev }; delete next[petId]; return next; });
    }
  }

  async function handleChat(item) {
    setChattingId(item.id);
    try {
      const conv = await openConversation({ petId: item.petId });
      if (conv?.id) navigate(ROUTES.conversation(conv.id));
    } catch {
      toast.error('Could not open chat. Please try again.');
    } finally {
      setChattingId('');
    }
  }

  return (
    <>
      <PageHeader
        title="My requests"
        description="Adoption and purchase requests you sent to sellers and shelters."
      />

      {requestsLoading && mine.length === 0 ? (
        <ListSkeleton count={3} />
      ) : mine.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="You have not sent any requests"
          description="Open a pet and choose Send adoption request or Send purchase request."
        >
          <Button to={ROUTES.pets}>Browse pets</Button>
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {mine.map((item) => {
            const pet = petCache[item.petId];
            const isLoading = petLoading[item.petId];
            if (!pet && !isLoading) {
              loadPet(item.petId);
            }
            return (
              <li key={item.id}>
                <Card>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {pet ? (
                          <Link
                            to={ROUTES.petDetails(pet.id)}
                            className="text-lg font-semibold text-slate-900 hover:text-primary-700"
                          >
                            {item.petName}
                          </Link>
                        ) : (
                          <span className="text-lg font-semibold text-slate-900">{item.petName}</span>
                        )}
                        <ListingTypeBadge type={item.petListingType} />
                      </div>
                      <p className="mt-1 text-sm text-slate-500">Sent on {formatDate(item.createdAt)}</p>
                    </div>
                    <RequestStatusBadge status={item.status} />
                  </div>

                  <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{item.message}</p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleChat(item)}
                      loading={chattingId === item.id}
                      loadingText="Opening chat…"
                    >
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      Chat with seller
                    </Button>
                  </div>

                  {item.status === REQUEST_STATUS.APPROVED && pet && (
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm text-emerald-800">
                        {pet.sellerName} approved your request. Contact them to arrange the next step.
                      </p>
                      <Button
                        href={whatsappLink(
                          pet.sellerPhone,
                          `Hello ${pet.sellerName}, my request for ${pet.name} was approved on ILovePets.`
                        )}
                        size="sm"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        WhatsApp seller
                      </Button>
                    </div>
                  )}
                  {item.status === REQUEST_STATUS.REJECTED && (
                    <p className="mt-4 text-sm text-slate-500">
                      This request was not accepted. You can still look for similar pets.
                    </p>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
