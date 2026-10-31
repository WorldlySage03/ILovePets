import { Badge } from '@/components/ui';
import { AVAILABILITY_LABELS, MODERATION_LABELS } from '@/config/constants';

const moderationTones = { pending: 'amber', approved: 'green', hidden: 'red' };
const availabilityTones = { available: 'blue', adopted: 'neutral', sold: 'neutral' };

// Admin decision on a listing: awaiting approval / approved / hidden.
export function ModerationBadge({ status }) {
  return <Badge tone={moderationTones[status] ?? 'neutral'}>{MODERATION_LABELS[status] ?? status}</Badge>;
}

// Seller-controlled state of the pet: available / adopted / sold.
export function AvailabilityBadge({ status }) {
  return <Badge tone={availabilityTones[status] ?? 'neutral'}>{AVAILABILITY_LABELS[status] ?? status}</Badge>;
}
