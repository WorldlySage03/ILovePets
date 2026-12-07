import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  ExternalLink,
  HandHeart,
  ImagePlus,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import SpeciesIcon from '@/components/pets/SpeciesIcon';
import GeoapifyMap from '@/components/maps/GeoapifyMap';
import ReportStatusBadge from '@/components/rescue/ReportStatusBadge';
import StatusStepper from '@/components/rescue/StatusStepper';
import StatusTimeline from '@/components/rescue/StatusTimeline';
import UrgencyBadge from '@/components/rescue/UrgencyBadge';
import { Badge, Button, Card, EmptyState, InlineStatus, Modal, PageLoader, Select, Spinner, Textarea } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import { useReports } from '@/context/ReportsContext';
import { useToast } from '@/context/ToastContext';
import { useUserLocation } from '@/context/UserLocationContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { REPORT_STATUS, RESCUE_ALERT_RADIUS_KM, ROLES } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { uploadImage } from '@/services/storage';
import { mapsLink, telLink, whatsappLink } from '@/utils/contact';
import { formatDateTime } from '@/utils/format';
import { distanceKm, formatDistance } from '@/utils/geo';

const rescueStatusOptions = [
  { value: REPORT_STATUS.RESCUED, label: 'Rescued (safe / at vet / shelter)' },
  { value: REPORT_STATUS.IN_PROGRESS, label: 'Rescue in progress' },
];

export default function RescueDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { getReport, submitStatusRequest } = useReports();
  const toast = useToast();
  const { location } = useUserLocation();
  const { alerts, markRead } = useNotifications();

  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(true);
  const [proofModalOpen, setProofModalOpen] = useState(false);
  const [requestedStatus, setRequestedStatus] = useState(REPORT_STATUS.RESCUED);
  const [proofDetails, setProofDetails] = useState('');
  const [proofPhotos, setProofPhotos] = useState([]);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [proofError, setProofError] = useState('');
  const [submittingProof, setSubmittingProof] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setReportLoading(true);
      try {
        const data = await getReport(id);
        if (!cancelled) setReport(data);
      } catch {
        if (!cancelled) setReport(null);
      } finally {
        if (!cancelled) setReportLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id, getReport, user?.id]);

  // Opening a report marks any matching notification as read.
  useEffect(() => {
    if (!report) return;
    const match = alerts.find((a) => !a.isRead && a.link === `/rescue/${report.id}`);
    if (match) markRead(match.id);
  }, [report?.id, alerts, markRead]);

  useDocumentTitle(report ? `${report.animal} needs help` : 'Report not found');

  if (reportLoading) {
    return (
      <PageLoader
        title="Loading rescue report…"
        subtitle="Fetching location details, photos, and rescue timeline."
      />
    );
  }

  if (!report) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Report not found" description="This report does not exist or was removed.">
          <Button to={ROUTES.rescue}>Back to rescue board</Button>
        </EmptyState>
      </div>
    );
  }

  const km = location ? distanceKm(location, report.coords) : null;
  const isOpen = report.status !== REPORT_STATUS.RESCUED;
  const helpMessage = `Hello ${report.reporterName}, I saw your report about the ${report.animal.toLowerCase()} at ${report.locationLabel} on ILovePets and I can help.`;
  const myRequests = user
    ? (report.statusRequests ?? []).filter((sr) => sr.requesterId === user.id)
    : [];
  const myPendingRequest = myRequests.find((sr) => sr.state === 'pending');
  const myLatestRequest = myRequests[0] ?? null;

  async function handleProofPhotos(event) {
    const files = Array.from(event.target.files ?? []).slice(0, 4 - proofPhotos.length);
    event.target.value = '';
    if (files.length === 0) return;

    setProofError('');
    setUploadingProof(true);
    try {
      const uploaded = await Promise.all(files.map((file) => uploadImage(file, 'strays')));
      setProofPhotos((current) => [...current, ...uploaded].slice(0, 4));
    } catch (error) {
      setProofError(error.message || 'Could not upload image.');
    } finally {
      setUploadingProof(false);
    }
  }

  async function handleProofSubmit(event) {
    event.preventDefault();
    if (proofDetails.trim().length < 10) {
      setProofError('Please write at least 10 characters explaining the rescue.');
      return;
    }
    if (proofPhotos.length === 0) {
      setProofError('Please attach at least 1 proof image.');
      return;
    }

    setProofError('');
    setSubmittingProof(true);
    try {
      const updated = await submitStatusRequest(report.id, {
        requestedStatus,
        details: proofDetails.trim(),
        proofPhotos,
      });
      if (updated) setReport(updated);
      toast.success('Rescue status request with proof sent to admin for review.');
      setProofModalOpen(false);
      setProofDetails('');
      setProofPhotos([]);
    } catch (error) {
      setProofError(error.message || 'Could not submit status request.');
    } finally {
      setSubmittingProof(false);
    }
  }

  return (
    <div className="container-page py-8">
      <Link to={ROUTES.rescue} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary-700">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to rescue board
      </Link>

      <div className="mt-6 flex items-start gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          <SpeciesIcon species={report.animal} className="h-7 w-7" />
        </span>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{report.animal} needs help</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <UrgencyBadge urgency={report.urgency} />
            <ReportStatusBadge status={report.status} />
            <span className="text-sm text-slate-500">Reported {formatDateTime(report.createdAt)}</span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Progress</h2>
            <div className="mt-5">
              <StatusStepper status={report.status} />
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Details</h2>
            {report.photo && (
              <img src={report.photo} alt={`${report.animal} reported at ${report.locationLabel}`} className="mt-4 max-h-96 w-full rounded-lg object-cover" />
            )}
            <p className="mt-4 whitespace-pre-line break-words text-slate-700">{report.description}</p>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Location</h2>
            <p className="mt-3 flex items-center gap-2 font-medium text-slate-900">
              <MapPin className="h-5 w-5 text-red-600" aria-hidden="true" />
              {report.locationLabel}
            </p>
            {report.landmark && <p className="mt-1 text-slate-600">{report.landmark}</p>}

            {km !== null && (
              <p className="mt-3 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                <BellRing className="h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
                {formatDistance(km)} from your saved location
                {km <= RESCUE_ALERT_RADIUS_KM && isOpen && ` (inside your ${RESCUE_ALERT_RADIUS_KM} km alert zone)`}
              </p>
            )}

            {report.coords && (
              <div className="mt-4">
                <GeoapifyMap
                  zoom={16}
                  markers={[
                    {
                      id: report.id,
                      lat: report.coords.lat,
                      lng: report.coords.lng,
                      title: `${report.animal} needs help`,
                      subtitle: report.locationLabel,
                      color:
                        report.urgency === 'critical'
                          ? '#d92d20'
                          : report.urgency === 'high'
                            ? '#e5642d'
                            : report.urgency === 'medium'
                              ? '#c77700'
                              : '#64748b',
                    },
                  ]}
                  className="h-60 w-full rounded-xl border border-slate-200"
                />
              </div>
            )}

            {(report.coords || report.locationLabel) && (
              <Button
                href={
                  report.coords
                    ? mapsLink(report.coords)
                    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(report.locationLabel)}`
                }
                variant="outline"
                className="mt-4"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Open in Google Maps
              </Button>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Updates</h2>
            <div className="mt-4">
              <StatusTimeline updates={report.updates} />
            </div>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <HandHeart className="h-5 w-5 text-primary-600" aria-hidden="true" />
              Can you help?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {isOpen
                ? 'If you are nearby, contact the reporter to coordinate. Please stay safe around injured animals.'
                : 'This animal has been rescued. Thank you to everyone who helped.'}
            </p>

            {isOpen &&
              (user ? (
                <div className="mt-4 space-y-3">
                  <p className="text-sm text-slate-500">
                    Reporter: <span className="font-medium text-slate-900">{report.reporterName}</span>
                  </p>
                  <Button href={whatsappLink(report.reporterPhone, helpMessage)} className="w-full">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    I can help (WhatsApp)
                  </Button>
                  <Button href={telLink(report.reporterPhone)} variant="outline" className="w-full">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Call reporter
                  </Button>

                  <div className="border-t border-slate-200 pt-3">
                    {myPendingRequest ? (
                      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                        <p className="font-semibold">Rescue proof submitted</p>
                        <p className="mt-1">
                          Waiting for admin review to mark this report as{' '}
                          <span className="font-medium">{myPendingRequest.requestedStatus.replace('-', ' ')}</span>.
                        </p>
                      </div>
                    ) : (
                      <>
                        {myLatestRequest && (
                          <div className="mb-2.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-700">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium">Last status request:</span>
                              <Badge tone={myLatestRequest.state === 'approved' ? 'green' : 'red'}>
                                {myLatestRequest.state}
                              </Badge>
                            </div>
                            {myLatestRequest.adminNote && (
                              <p className="mt-1 text-slate-600">{myLatestRequest.adminNote}</p>
                            )}
                          </div>
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setProofError('');
                            setProofModalOpen(true);
                          }}
                          className="w-full border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                        >
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Rescued this animal? Send proof
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                  <p className="flex items-center gap-2 font-medium text-slate-800">
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    Contact details are private
                  </p>
                  <p className="mt-1">Log in to see how to reach the reporter.</p>
                  <Button to={ROUTES.login} className="mt-3 w-full">
                    Log in
                  </Button>
                </div>
              ))}
          </Card>

          {user?.role === ROLES.ADMIN && (
            <Button to={ROUTES.admin.rescue} variant="dark" className="w-full">
              Manage in admin panel
            </Button>
          )}
        </aside>
      </div>

      <Modal
        open={proofModalOpen}
        onClose={() => setProofModalOpen(false)}
        title="Send rescue status change proof"
        description="Submit rescue details and at least one photo as proof so an admin can verify and update this stray report."
        footer={
          <>
            <Button variant="outline" onClick={() => setProofModalOpen(false)} disabled={submittingProof}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="rescue-proof-form"
              loading={submittingProof || uploadingProof}
              loadingText={uploadingProof ? 'Uploading photo…' : 'Submitting proof…'}
            >
              Send to admin
            </Button>
          </>
        }
      >
        <form id="rescue-proof-form" onSubmit={handleProofSubmit} className="space-y-4">
          <Select
            label="Requested status"
            value={requestedStatus}
            onChange={(event) => setRequestedStatus(event.target.value)}
            options={rescueStatusOptions}
          />

          <Textarea
            label="Rescue details"
            rows={4}
            required
            value={proofDetails}
            onChange={(event) => {
              setProofDetails(event.target.value);
              setProofError('');
            }}
            placeholder="Describe how and when the animal was rescued, its condition, and where it is now (home, shelter, or vet)."
          />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Proof image(s) *
            </label>
            <div className="flex flex-wrap gap-2">
              {proofPhotos.map((photo, idx) => (
                <div
                  key={`${photo.storagePath}-${idx}`}
                  className="relative h-20 w-20 overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                >
                  <img src={photo.url} alt={`Rescue proof ${idx + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    aria-label="Remove proof photo"
                    onClick={() =>
                      setProofPhotos((current) => current.filter((_, pos) => pos !== idx))
                    }
                    className="absolute right-1 top-1 rounded-full bg-slate-900/75 p-0.5 text-white hover:bg-slate-900"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
              {proofPhotos.length < 4 && (
                <label className="flex h-20 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-xs font-medium text-slate-600 hover:border-primary-500 hover:text-primary-700">
                  {uploadingProof ? (
                    <Spinner size="sm" label="Uploading…" className="flex-col text-[11px]" />
                  ) : (
                    <>
                      <ImagePlus className="h-5 w-5" aria-hidden="true" />
                      <span>Add photo</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploadingProof}
                    onChange={handleProofPhotos}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">Upload 1 to 4 clear photos of the rescued animal.</p>
          </div>

          {proofError && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {proofError}
            </p>
          )}

          {submittingProof && (
            <InlineStatus title="Sending proof to admin…" subtitle="Notifying admins to verify and update status." />
          )}
        </form>
      </Modal>
    </div>
  );
}
