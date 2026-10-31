import { Badge } from '@/components/ui';
import { LISTING_TYPES } from '@/config/constants';

export default function ListingTypeBadge({ type }) {
  return type === LISTING_TYPES.ADOPTION ? (
    <Badge tone="green">Adoption</Badge>
  ) : (
    <Badge tone="blue">For sale</Badge>
  );
}
