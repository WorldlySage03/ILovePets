import { Badge } from '@/components/ui';
import { URGENCY_LABELS } from '@/config/constants';

const tones = { low: 'neutral', medium: 'amber', high: 'red' };

export default function UrgencyBadge({ urgency }) {
  return <Badge tone={tones[urgency] ?? 'neutral'}>{URGENCY_LABELS[urgency] ?? urgency}</Badge>;
}
