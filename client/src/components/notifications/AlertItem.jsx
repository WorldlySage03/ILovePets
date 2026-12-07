import { Link } from 'react-router-dom';
import { BellRing } from 'lucide-react';
import SpeciesIcon from '@/components/pets/SpeciesIcon';
import UrgencyBadge from '@/components/rescue/UrgencyBadge';
import { ROUTES } from '@/config/routes';
import { cn } from '@/utils/cn';
import { timeAgo } from '@/utils/format';
import { formatDistance } from '@/utils/geo';

// Supports both legacy rescue-alert shape ({ report, distanceKm })
// and backend Notification shape ({ id, title, body, link, isRead, createdAt }).
export default function AlertItem({ alert, onOpen }) {
  const { report, distanceKm, isRead } = alert;
  const to = report ? ROUTES.rescueDetails(report.id) : alert.link || ROUTES.account.notifications;
  const title = report
    ? `${report.animal} needs help${distanceKm != null ? `, ${formatDistance(distanceKm)} from you` : ''}`
    : alert.title;
  const description = report ? report.description : alert.body;
  const timestamp = report ? report.createdAt : alert.createdAt;

  return (
    <Link
      to={to}
      onClick={() => onOpen?.(alert.id)}
      className={cn(
        'flex gap-4 rounded-xl border p-4 hover:border-slate-300',
        isRead ? 'border-slate-200 bg-white' : 'border-primary-200 bg-primary-50'
      )}
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-primary-700">
        {report ? <SpeciesIcon species={report.animal} /> : <BellRing className="h-5 w-5" aria-hidden="true" />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-slate-900">{title}</p>
          {report && <UrgencyBadge urgency={report.urgency} />}
          {!isRead && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-primary-700">
              <span className="h-2 w-2 rounded-full bg-primary-600" aria-hidden="true" />
              New
            </span>
          )}
        </div>
        {description && <p className="mt-1 line-clamp-2 text-sm text-slate-600">{description}</p>}
        <p className="mt-1 text-xs text-slate-500">
          {report ? `${report.locationLabel} · ` : ''}
          {timestamp ? timeAgo(timestamp) : ''}
        </p>
      </div>
    </Link>
  );
}
