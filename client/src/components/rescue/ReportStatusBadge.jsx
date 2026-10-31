import { Badge } from '@/components/ui';
import { REPORT_STATUS_LABELS } from '@/config/constants';

const tones = { pending: 'amber', 'in-progress': 'blue', rescued: 'green' };

export default function ReportStatusBadge({ status }) {
  return <Badge tone={tones[status] ?? 'neutral'}>{REPORT_STATUS_LABELS[status] ?? status}</Badge>;
}
