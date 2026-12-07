import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ExternalLink, Image as ImageIcon, Phone, Siren, User, X } from 'lucide-react';
import ReportStatusBadge from '@/components/rescue/ReportStatusBadge';
import UrgencyBadge from '@/components/rescue/UrgencyBadge';
import {
  Badge,
  Button,
  EmptyState,
  Modal,
  PageHeader,
  SegmentedControl,
  Select,
  TBody,
  THead,
  Table,
  TableSkeleton,
  Td,
  Textarea,
  Th,
} from '@/components/ui';
import { useReports } from '@/context/ReportsContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { REPORT_STATUS, REPORT_STATUS_LABELS, REPORT_STATUS_ORDER, URGENCY_LEVELS } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { formatDateTime, timeAgo } from '@/utils/format';

const statusOptions = REPORT_STATUS_ORDER.map((value) => ({ value, label: REPORT_STATUS_LABELS[value] }));

export default function AdminRescuePage() {
  useDocumentTitle('Rescue reports');
  const { reports, loading: reportsLoading, fetchReports, updateReportStatus, reviewStatusRequest } = useReports();
  const toast = useToast();
  const [filter, setFilter] = useState('open');
  const [urgency, setUrgency] = useState('');
  const [editing, setEditing] = useState(null);
  const [nextStatus, setNextStatus] = useState(REPORT_STATUS.PENDING);
  const [note, setNote] = useState('');
  const [savingManual, setSavingManual] = useState(false);
  const [requestNotes, setRequestNotes] = useState({});
  const [reviewingRequestId, setReviewingRequestId] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    fetchReports().catch(() => {});
  }, [fetchReports]);

  const count = (value) => reports.filter((report) => report.status === value).length;
  const open = reports.filter((report) => report.status !== REPORT_STATUS.RESCUED).length;
  const withRequests = reports.filter((report) => (report.pendingRequestsCount ?? 0) > 0).length;

  const visible = reports
    .filter((report) => {
      if (filter === 'open') return report.status !== REPORT_STATUS.RESCUED;
      if (filter === 'requests') return (report.pendingRequestsCount ?? 0) > 0;
      return filter === 'all' || report.status === filter;
    })
    .filter((report) => !urgency || report.urgency === urgency);

  const filterOptions = [
    { value: 'open', label: `Open (${open})` },
    { value: 'requests', label: `Proof requests (${withRequests})` },
    { value: REPORT_STATUS.PENDING, label: `Pending (${count(REPORT_STATUS.PENDING)})` },
    { value: REPORT_STATUS.IN_PROGRESS, label: `In progress (${count(REPORT_STATUS.IN_PROGRESS)})` },
    { value: REPORT_STATUS.RESCUED, label: `Rescued (${count(REPORT_STATUS.RESCUED)})` },
    { value: 'all', label: `All (${reports.length})` },
  ];

  function openEditor(report) {
    setEditing(report);
    setNextStatus(report.status);
    setNote('');
    setRequestNotes({});
  }

  function closeEditor() {
    setEditing(null);
  }

  async function handleSave(event) {
    event.preventDefault();
    setSavingManual(true);
    try {
      const updated = await updateReportStatus(editing.id, nextStatus, note);
      if (updated) setEditing(updated);
      toast.success(`Report updated: ${REPORT_STATUS_LABELS[nextStatus]}.`);
      closeEditor();
    } catch {
      toast.error('Could not update report. Please try again.');
    } finally {
      setSavingManual(false);
    }
  }

  async function handleReviewRequest(request, action) {
    if (!editing) return;
    setReviewingRequestId(request.id);
    try {
      const adminNote = (requestNotes[request.id] ?? '').trim();
      const updated = await reviewStatusRequest(editing.id, request.id, {
        action,
        adminNote,
      });
      if (updated) {
        setEditing(updated);
        setNextStatus(updated.status);
      }
      toast.success(
        action === 'approve'
          ? `Approved proof and updated status to ${REPORT_STATUS_LABELS[request.requestedStatus] ?? request.requestedStatus}.`
          : 'Status change request rejected.'
      );
    } catch (error) {
      toast.error(error.message || 'Could not process status change request.');
    } finally {
      setReviewingRequestId('');
    }
  }

  const unchanged = !editing || (nextStatus === editing.status && note.trim() === '');

  return (
    <>
      <PageHeader
        title="Rescue reports"
        description="Review user-submitted rescue proof and move reports from pending to rescued. Approved updates appear on the public timeline."
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SegmentedControl ariaLabel="Filter reports" options={filterOptions} value={filter} onChange={setFilter} />
        <Select
          aria-label="Filter by urgency"
          value={urgency}
          onChange={(event) => setUrgency(event.target.value)}
          options={URGENCY_LEVELS.map((level) => ({ value: level.value, label: level.label }))}
          placeholder="Any urgency"
          className="lg:w-48"
        />
      </div>

      {reportsLoading && reports.length === 0 ? (
        <TableSkeleton rows={5} columns={7} />
      ) : visible.length === 0 ? (
        <EmptyState icon={Siren} title="No reports in this view" description="Try another filter." />
      ) : (
        <Table>
          <THead>
            <Th>Animal</Th>
            <Th>Location</Th>
            <Th>Urgency</Th>
            <Th>Reporter</Th>
            <Th>Status</Th>
            <Th>Reported</Th>
            <Th className="text-right">Actions</Th>
          </THead>
          <TBody>
            {visible.map((report) => (
              <tr key={report.id}>
                <Td>
                  <Link to={ROUTES.rescueDetails(report.id)} className="font-semibold text-slate-900 hover:text-primary-700">
                    {report.animal}
                  </Link>
                  <p className="line-clamp-1 max-w-[16rem] text-xs text-slate-500">{report.description}</p>
                </Td>
                <Td className="whitespace-nowrap">{report.locationLabel}</Td>
                <Td>
                  <UrgencyBadge urgency={report.urgency} />
                </Td>
                <Td className="whitespace-nowrap">
                  {report.reporterName}
                  <p className="text-xs text-slate-500">{report.reporterPhone}</p>
                </Td>
                <Td>
                  <div className="flex flex-col items-start gap-1">
                    <ReportStatusBadge status={report.status} />
                    {(report.pendingRequestsCount ?? 0) > 0 && (
                      <Badge tone="amber">
                        {report.pendingRequestsCount}{' '}
                        {report.pendingRequestsCount === 1 ? 'proof request' : 'proof requests'}
                      </Badge>
                    )}
                  </div>
                </Td>
                <Td className="whitespace-nowrap">{timeAgo(report.createdAt)}</Td>
                <Td className="text-right">
                  <Button
                    size="sm"
                    variant={(report.pendingRequestsCount ?? 0) > 0 ? 'primary' : 'outline'}
                    onClick={() => openEditor(report)}
                  >
                    {(report.pendingRequestsCount ?? 0) > 0
                      ? `Review proof (${report.pendingRequestsCount})`
                      : 'Update status'}
                  </Button>
                </Td>
              </tr>
            ))}
          </TBody>
        </Table>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={closeEditor}
        title={editing ? `${editing.animal} rescue review` : 'Update rescue status'}
        description={editing ? `${editing.locationLabel} · Current status: ${REPORT_STATUS_LABELS[editing.status] ?? editing.status}` : ''}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={closeEditor} disabled={savingManual}>
              Close
            </Button>
            <Button
              type="submit"
              form="status-form"
              disabled={unchanged}
              loading={savingManual}
              loadingText="Saving…"
            >
              Save manual update
            </Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
              <div className="flex min-w-0 items-start gap-3">
                {editing.photo && (
                  <button
                    type="button"
                    onClick={() => setPreviewUrl(editing.photo)}
                    className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                  >
                    <img src={editing.photo} alt={editing.animal} className="h-full w-full object-cover" />
                  </button>
                )}
                <div className="min-w-0">
                  <p className="font-medium text-slate-900">{editing.description}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Reported by {editing.reporterName}
                    {editing.reporterPhone ? ` (${editing.reporterPhone})` : ''} · {formatDateTime(editing.createdAt)}
                  </p>
                </div>
              </div>
              <Link
                to={ROUTES.rescueDetails(editing.id)}
                className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary-700 hover:underline"
              >
                Open report
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {editing.statusRequests?.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  User Status Change &amp; Proof Requests ({editing.statusRequests.length})
                </h3>
                {editing.statusRequests.map((reqItem) => {
                  const isPending = reqItem.state === 'pending';
                  const isBusy = reviewingRequestId === reqItem.id;
                  return (
                    <div
                      key={reqItem.id}
                      className={`rounded-xl border p-4 ${
                        isPending ? 'border-amber-200 bg-amber-50/50' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-0.5 text-sm">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                              <User className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                              {reqItem.requesterName}
                            </span>
                            <Badge tone="blue">
                              Requested: {REPORT_STATUS_LABELS[reqItem.requestedStatus] ?? reqItem.requestedStatus}
                            </Badge>
                            <Badge
                              tone={
                                reqItem.state === 'approved'
                                  ? 'green'
                                  : reqItem.state === 'rejected'
                                    ? 'red'
                                    : 'amber'
                              }
                            >
                              {reqItem.state}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-500">
                            {reqItem.requesterEmail}
                            {reqItem.requesterPhone && (
                              <span className="ml-2 inline-flex items-center gap-1">
                                <Phone className="h-3 w-3" aria-hidden="true" />
                                {reqItem.requesterPhone}
                              </span>
                            )}
                            {' · '}
                            {formatDateTime(reqItem.createdAt)}
                          </p>
                        </div>
                      </div>

                      <p className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-white p-3 text-sm text-slate-700">
                        {reqItem.details}
                      </p>

                      {reqItem.proofPhotos?.length > 0 && (
                        <div className="mt-3">
                          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            Proof photos ({reqItem.proofPhotos.length})
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {reqItem.proofPhotos.map((photo, idx) => (
                              <button
                                key={`${reqItem.id}-proof-${idx}`}
                                type="button"
                                onClick={() => setPreviewUrl(photo.url)}
                                className="overflow-hidden rounded-lg border border-slate-200 hover:border-primary-600"
                              >
                                <img
                                  src={photo.url}
                                  alt={`Rescue proof ${idx + 1}`}
                                  className="h-20 w-20 object-cover"
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {isPending ? (
                        <div className="mt-3 space-y-2.5 border-t border-amber-200/70 pt-3">
                          <Textarea
                            label="Admin note (optional, shown on timeline / to rescuer)"
                            rows={2}
                            value={requestNotes[reqItem.id] ?? ''}
                            onChange={(e) =>
                              setRequestNotes((curr) => ({ ...curr, [reqItem.id]: e.target.value }))
                            }
                            placeholder="Optional note about the rescue verification..."
                          />
                          <div className="flex flex-wrap justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="dangerOutline"
                              loading={isBusy}
                              onClick={() => handleReviewRequest(reqItem, 'reject')}
                            >
                              {!isBusy && <X className="h-3.5 w-3.5" aria-hidden="true" />}
                              Reject
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              loading={isBusy}
                              loadingText="Approving…"
                              onClick={() => handleReviewRequest(reqItem, 'approve')}
                            >
                              {!isBusy && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                              {`Approve & mark ${REPORT_STATUS_LABELS[reqItem.requestedStatus] ?? reqItem.requestedStatus}`}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        reqItem.adminNote && (
                          <p className="mt-2.5 text-xs text-slate-600">
                            <strong>Admin note:</strong> {reqItem.adminNote}
                            {reqItem.reviewedByName ? ` — ${reqItem.reviewedByName}` : ''}
                          </p>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <form id="status-form" onSubmit={handleSave} className="space-y-4 border-t border-slate-200 pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Manual Status Update
              </h3>
              <Select
                label="Status"
                value={nextStatus}
                onChange={(event) => setNextStatus(event.target.value)}
                options={statusOptions}
              />
              <Textarea
                label="Note (shown publicly)"
                rows={3}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="For example: volunteer team dispatched, animal moved to a shelter."
              />
            </form>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(previewUrl)}
        onClose={() => setPreviewUrl('')}
        title="Proof photo"
        size="lg"
      >
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Rescue proof preview"
            className="max-h-[70vh] w-full rounded-lg object-contain"
          />
        )}
      </Modal>
    </>
  );
}
