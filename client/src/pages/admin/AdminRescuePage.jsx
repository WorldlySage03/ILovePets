import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Siren } from 'lucide-react';
import ReportStatusBadge from '@/components/rescue/ReportStatusBadge';
import UrgencyBadge from '@/components/rescue/UrgencyBadge';
import {
  Button,
  EmptyState,
  Modal,
  PageHeader,
  SegmentedControl,
  Select,
  TBody,
  THead,
  Table,
  Td,
  Textarea,
  Th,
} from '@/components/ui';
import { useReports } from '@/context/ReportsContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { REPORT_STATUS, REPORT_STATUS_LABELS, REPORT_STATUS_ORDER, URGENCY_LEVELS } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { timeAgo } from '@/utils/format';

const statusOptions = REPORT_STATUS_ORDER.map((value) => ({ value, label: REPORT_STATUS_LABELS[value] }));

export default function AdminRescuePage() {
  useDocumentTitle('Rescue reports');
  const { reports, updateReportStatus } = useReports();
  const toast = useToast();
  const [filter, setFilter] = useState('open');
  const [urgency, setUrgency] = useState('');
  const [editing, setEditing] = useState(null);
  const [nextStatus, setNextStatus] = useState(REPORT_STATUS.PENDING);
  const [note, setNote] = useState('');

  const count = (value) => reports.filter((report) => report.status === value).length;
  const open = reports.filter((report) => report.status !== REPORT_STATUS.RESCUED).length;

  const visible = reports
    .filter((report) => {
      if (filter === 'open') return report.status !== REPORT_STATUS.RESCUED;
      return filter === 'all' || report.status === filter;
    })
    .filter((report) => !urgency || report.urgency === urgency);

  const filterOptions = [
    { value: 'open', label: `Open (${open})` },
    { value: REPORT_STATUS.PENDING, label: `Pending (${count(REPORT_STATUS.PENDING)})` },
    { value: REPORT_STATUS.IN_PROGRESS, label: `In progress (${count(REPORT_STATUS.IN_PROGRESS)})` },
    { value: REPORT_STATUS.RESCUED, label: `Rescued (${count(REPORT_STATUS.RESCUED)})` },
    { value: 'all', label: `All (${reports.length})` },
  ];

  function openEditor(report) {
    setEditing(report);
    setNextStatus(report.status);
    setNote('');
  }

  function closeEditor() {
    setEditing(null);
  }

  async function handleSave(event) {
    event.preventDefault();
    try {
      await updateReportStatus(editing.id, nextStatus, note);
      toast.success(`Report updated: ${REPORT_STATUS_LABELS[nextStatus]}.`);
    } catch {
      toast.error('Could not update report. Please try again.');
    }
    closeEditor();
  }

  const unchanged = !editing || (nextStatus === editing.status && note.trim() === '');

  return (
    <>
      <PageHeader
        title="Rescue reports"
        description="Move reports from pending to rescued. Every change and note appears on the public timeline."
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

      {visible.length === 0 ? (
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
                  <ReportStatusBadge status={report.status} />
                </Td>
                <Td className="whitespace-nowrap">{timeAgo(report.createdAt)}</Td>
                <Td className="text-right">
                  <Button size="sm" onClick={() => openEditor(report)}>
                    Update status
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
        title="Update rescue status"
        description={editing ? `${editing.animal} at ${editing.locationLabel}` : ''}
        footer={
          <>
            <Button variant="outline" onClick={closeEditor}>
              Cancel
            </Button>
            <Button type="submit" form="status-form" disabled={unchanged}>
              Save update
            </Button>
          </>
        }
      >
        <form id="status-form" onSubmit={handleSave} className="space-y-4">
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
      </Modal>
    </>
  );
}
