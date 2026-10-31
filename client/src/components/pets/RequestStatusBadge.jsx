import { Badge } from '@/components/ui';
import { REQUEST_STATUS_LABELS } from '@/config/constants';

const tones = { pending: 'amber', approved: 'green', rejected: 'red' };

export default function RequestStatusBadge({ status }) {
  return <Badge tone={tones[status] ?? 'neutral'}>{REQUEST_STATUS_LABELS[status] ?? status}</Badge>;
}
