import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flag, Inbox, MessageCircle, MessageSquare } from 'lucide-react';
import ReportUserModal from '@/components/common/ReportUserModal';
import ListingTypeBadge from '@/components/pets/ListingTypeBadge';
import RequestStatusBadge from '@/components/pets/RequestStatusBadge';
import { Button, Card, EmptyState, ListSkeleton, PageHeader, SegmentedControl } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useMessages } from '@/context/MessagesContext';
import { useRequests } from '@/context/RequestsContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { REQUEST_STATUS } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { whatsappLink } from '@/utils/contact';
import { formatDate } from '@/utils/format';

export default function SellerRequestsPage() {
  useDocumentTitle('Requests');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { openConversation } = useMessages();
  const { requests, loading: requestsLoading, fetchReceived, setRequestStatus } = useRequests();
  const toast = useToast();
  const [filter, setFilter] = useState('all');
  const [deciding, setDeciding] = useState(new Set());
  const [chattingId, setChattingId] = useState('');
  const [reportingItem, setReportingItem] = useState(null);

  useEffect(() => {
    fetchReceived();
  }, [fetchReceived]);

  const mine = requests.filter((item) => item.ownerId === user.id);
  const count = (status) => mine.filter((item) => item.status === status).length;
  const visible = filter === 'all' ? mine : mine.filter((item) => item.status === filter);

  const options = [
    { value: 'all', label: `All (${mine.length})` },
    { value: REQUEST_STATUS.PENDING, label: `Pending (${count(REQUEST_STATUS.PENDING)})` },
    { value: REQUEST_STATUS.APPROVED, label: `Approved (${count(REQUEST_STATUS.APPROVED)})` },
    { value: REQUEST_STATUS.REJECTED, label: `Rejected (${count(REQUEST_STATUS.REJECTED)})` },
  ];

  async function decide(item, status) {
    setDeciding((prev) => new Set([...prev, item.id]));
    try {
      await setRequestStatus(item.id, status);
      toast.success(
        status === REQUEST_STATUS.APPROVED
          ? `Approved ${item.applicantName}'s request for ${item.petName}.`
          : `Rejected ${item.applicantName}'s request for ${item.petName}.`
      );
    } catch {
      toast.error('Could not update request. Please try again.');
    } finally {
      setDeciding((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }
  }

  async function handleChat(item) {
    setChattingId(item.id);
    try {
      const conv = await openConversation({ petId: item.petId, buyerId: item.applicantId });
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
        title="Requests"
        description="Adoption and purchase requests for your pets. Approve a request to let the buyer contact you."
      />

      {requestsLoading && mine.length === 0 ? (
        <ListSkeleton count={3} />
      ) : mine.length === 0 ? (
        <EmptyState icon={Inbox} title="No requests yet" description="Requests appear here when someone is interested in your pets." />
      ) : (
        <>
          <SegmentedControl ariaLabel="Filter requests" options={options} value={filter} onChange={setFilter} className="mb-4" />

          {visible.length === 0 ? (
            <EmptyState title="Nothing in this view" description="Try another filter." />
          ) : (
            <ul className="space-y-4">
              {visible.map((item) => (
                <li key={item.id}>
                  <Card>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">{item.applicantName}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                          wants
                          <Link to={ROUTES.petDetails(item.petId)} className="font-medium text-primary-700 hover:underline">
                            {item.petName}
                          </Link>
                          <ListingTypeBadge type={item.petListingType} />
                          <span>· {formatDate(item.createdAt)}</span>
                        </p>
                      </div>
                      <RequestStatusBadge status={item.status} />
                    </div>

                    <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{item.message}</p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {item.status === REQUEST_STATUS.PENDING && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => decide(item, REQUEST_STATUS.APPROVED)}
                            loading={deciding.has(item.id)}
                            loadingText="Saving…"
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="dangerOutline"
                            onClick={() => decide(item, REQUEST_STATUS.REJECTED)}
                            loading={deciding.has(item.id)}
                            loadingText="Saving…"
                          >
                            Reject
                          </Button>
                        </>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleChat(item)}
                        loading={chattingId === item.id}
                        loadingText="Opening chat…"
                      >
                        <MessageSquare className="h-4 w-4" aria-hidden="true" />
                        Chat with {item.applicantName.split(' ')[0]}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        href={whatsappLink(
                          item.applicantPhone,
                          `Hello ${item.applicantName}, about your request for ${item.petName} on ILovePets.`
                        )}
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        WhatsApp {item.applicantName.split(' ')[0]}
                      </Button>
                      <Button
                        size="sm"
                        variant="dangerOutline"
                        onClick={() => setReportingItem(item)}
                      >
                        <Flag className="h-4 w-4" aria-hidden="true" />
                        Report
                      </Button>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {reportingItem && (
        <ReportUserModal
          open={Boolean(reportingItem)}
          onClose={() => setReportingItem(null)}
          reportedUserId={reportingItem.applicantId}
          reportedUserName={reportingItem.applicantName}
          context="other"
          petId={reportingItem.petId}
          subjectLabel={`request from ${reportingItem.applicantName}`}
        />
      )}
    </>
  );
}
