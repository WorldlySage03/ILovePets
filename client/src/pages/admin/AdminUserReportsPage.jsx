import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flag, Image as ImageIcon } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ListSkeleton,
  Modal,
  PageHeader,
  SegmentedControl,
  Select,
  Textarea,
} from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { ROUTES } from '@/config/routes';
import { get, patch } from '@/services/api';
import { timeAgo } from '@/utils/format';

const STATUS_LABELS = {
  pending: 'Pending',
  reviewed: 'Under review',
  resolved: 'Resolved',
  dismissed: 'Dismissed',
};

const STATUS_TONES = {
  pending: 'amber',
  reviewed: 'blue',
  resolved: 'green',
  dismissed: 'slate',
};

const CONTEXT_LABELS = {
  listing: 'Listing',
  chat: 'Chat',
  other: 'Other',
};

const REASON_LABELS = {
  scam: 'Scam / fraud',
  'fake-listing': 'Fake listing',
  harassment: 'Harassment',
  'inappropriate-content': 'Inappropriate content',
  'animal-abuse': 'Animal welfare',
  other: 'Other',
};

const statusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'reviewed', label: 'Under review' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'dismissed', label: 'Dismissed' },
];

export default function AdminUserReportsPage() {
  useDocumentTitle('User reports');
  const { updateUser } = useAuth();
  const toast = useToast();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('pending');
  const [contextFilter, setContextFilter] = useState('');

  const [reviewing, setReviewing] = useState(null);
  const [nextStatus, setNextStatus] = useState('reviewed');
  const [adminNote, setAdminNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [togglingUser, setTogglingUser] = useState(false);

  const [previewUrl, setPreviewUrl] = useState('');

  async function loadReports() {
    setLoading(true);
    try {
      const res = await get('/admin/user-reports');
      setReports(res.data ?? []);
    } catch {
      toast.error('Could not load user reports.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  const count = (status) => reports.filter((r) => r.status === status).length;

  const visible = reports
    .filter((r) => tab === 'all' || r.status === tab)
    .filter((r) => !contextFilter || r.context === contextFilter);

  const tabOptions = [
    { value: 'pending', label: `Pending (${count('pending')})` },
    { value: 'reviewed', label: `Under review (${count('reviewed')})` },
    { value: 'resolved', label: `Resolved (${count('resolved')})` },
    { value: 'dismissed', label: `Dismissed (${count('dismissed')})` },
    { value: 'all', label: `All (${reports.length})` },
  ];

  function openReview(report) {
    setReviewing(report);
    setNextStatus(report.status);
    setAdminNote(report.adminNote ?? '');
  }

  async function handleSaveReview(event) {
    event.preventDefault();
    if (!reviewing) return;
    setSaving(true);
    try {
      const res = await patch(`/admin/user-reports/${reviewing._id}`, {
        status: nextStatus,
        adminNote: adminNote.trim(),
      });
      const updated = res.data;
      setReports((current) =>
        current.map((r) => (r._id === reviewing._id ? updated : r))
      );
      toast.success(`Report marked as ${STATUS_LABELS[nextStatus].toLowerCase()}.`);
      setReviewing(null);
    } catch {
      toast.error('Could not update report.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleReportedUser(report) {
    const target = report.reportedUserId;
    if (!target?._id) return;
    const suspend = target.isActive !== false;
    setTogglingUser(true);
    try {
      await updateUser(target._id, { status: suspend ? 'suspended' : 'active' });
      setReports((current) =>
        current.map((r) =>
          r.reportedUserId?._id === target._id
            ? {
                ...r,
                reportedUserId: { ...r.reportedUserId, isActive: !suspend },
              }
            : r
        )
      );
      if (reviewing && reviewing.reportedUserId?._id === target._id) {
        setReviewing((prev) => ({
          ...prev,
          reportedUserId: { ...prev.reportedUserId, isActive: !suspend },
        }));
      }
      toast.success(suspend ? `${target.name} was suspended.` : `${target.name} was reactivated.`);
    } catch {
      toast.error('Could not update user status.');
    } finally {
      setTogglingUser(false);
    }
  }

  if (loading) {
    return (
      <>
        <PageHeader
          title="User & chat reports"
          description="Inspect reports submitted against sellers or buyers, view attached screenshot proof, and take action."
        />
        <ListSkeleton count={4} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="User & chat reports"
        description="Inspect reports submitted against sellers or buyers, view attached screenshot proof, and take action."
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SegmentedControl
          ariaLabel="Filter reports by status"
          options={tabOptions}
          value={tab}
          onChange={setTab}
        />
        <Select
          aria-label="Filter by source"
          value={contextFilter}
          onChange={(e) => setContextFilter(e.target.value)}
          options={[
            { value: 'listing', label: 'Listing reports' },
            { value: 'chat', label: 'Chat reports' },
            { value: 'other', label: 'Other reports' },
          ]}
          placeholder="All sources"
          className="lg:w-48"
        />
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={Flag}
          title="No reports in this view"
          description="Reports submitted against buyers or sellers will appear here."
        />
      ) : (
        <ul className="space-y-4">
          {visible.map((report) => {
            const reported = report.reportedUserId;
            const reporter = report.reporterId;
            const suspended = reported?.isActive === false;
            return (
              <li key={report._id}>
                <Card>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-slate-900">
                          Reported: {reported?.name ?? 'User'}
                        </p>
                        <Badge tone="slate">{reported?.role ?? 'user'}</Badge>
                        {suspended && <Badge tone="red">Suspended</Badge>}
                        <Badge tone={STATUS_TONES[report.status] ?? 'slate'}>
                          {STATUS_LABELS[report.status] ?? report.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        By {reporter?.name ?? 'User'} ({reporter?.email}) ·{' '}
                        {CONTEXT_LABELS[report.context] ?? report.context} ·{' '}
                        {REASON_LABELS[report.reason] ?? report.reason} ·{' '}
                        {timeAgo(report.createdAt)}
                      </p>
                      {report.petId && (
                        <Link
                          to={ROUTES.petDetails(report.petId._id)}
                          className="mt-1 inline-block text-xs font-medium text-primary-700 hover:underline"
                        >
                          Listing: {report.petId.title}
                        </Link>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" onClick={() => openReview(report)}>
                        Review
                      </Button>
                      {reported?._id && (
                        <Button
                          size="sm"
                          variant={suspended ? 'outline' : 'dangerOutline'}
                          disabled={togglingUser}
                          onClick={() => handleToggleReportedUser(report)}
                        >
                          {suspended ? 'Reactivate user' : 'Suspend user'}
                        </Button>
                      )}
                    </div>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                    {report.description}
                  </p>

                  {report.evidencePhotos?.length > 0 && (
                    <div className="mt-3">
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        Attached proof ({report.evidencePhotos.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {report.evidencePhotos.map((photo, idx) => (
                          <button
                            key={`${report._id}-ev-${idx}`}
                            type="button"
                            onClick={() => setPreviewUrl(photo.url)}
                            className="overflow-hidden rounded-lg border border-slate-200 hover:border-primary-600"
                          >
                            <img
                              src={photo.url}
                              alt={`Evidence ${idx + 1}`}
                              className="h-20 w-20 object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {report.adminNote && (
                    <p className="mt-3 text-xs text-slate-500">
                      <strong>Admin note:</strong> {report.adminNote}
                    </p>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={Boolean(reviewing)}
        onClose={() => setReviewing(null)}
        title="Review report"
        description={
          reviewing
            ? `Against ${reviewing.reportedUserId?.name ?? 'user'} (${reviewing.reportedUserId?.email ?? ''})`
            : ''
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setReviewing(null)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="admin-user-report-form" loading={saving} loadingText="Saving…">
              Save decision
            </Button>
          </>
        }
      >
        <form id="admin-user-report-form" onSubmit={handleSaveReview} className="space-y-4">
          <Select
            label="Status"
            value={nextStatus}
            onChange={(e) => setNextStatus(e.target.value)}
            options={statusOptions}
          />
          <Textarea
            label="Admin note (internal)"
            rows={3}
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
            placeholder="Record what action was taken or why this was dismissed."
          />
        </form>
      </Modal>

      <Modal
        open={Boolean(previewUrl)}
        onClose={() => setPreviewUrl('')}
        title="Screenshot proof"
        size="lg"
      >
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Attached proof screenshot"
            className="max-h-[70vh] w-full rounded-lg object-contain"
          />
        )}
      </Modal>
    </>
  );
}
