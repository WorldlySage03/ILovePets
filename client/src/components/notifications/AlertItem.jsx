import { Link } from 'react-router-dom';
import SpeciesIcon from '@/components/pets/SpeciesIcon';
import UrgencyBadge from '@/components/rescue/UrgencyBadge';
import { ROUTES } from '@/config/routes';
import { cn } from '@/utils/cn';
import { timeAgo } from '@/utils/format';
import { formatDistance } from '@/utils/geo';

// One rescue alert: { id, report, distanceKm, isRead }.
export default function AlertItem({ alert, onOpen }) {
  const { report, distanceKm, isRead } = alert;

  return (
    <Link
      to={ROUTES.rescueDetails(report.id)}
      onClick={() => onOpen?.(alert.id)}
      className={cn(
        'flex gap-4 rounded-xl border p-4 hover:border-slate-300',
        isRead ? 'border-slate-200 bg-white' : 'border-primary-200 bg-primary-50'
      )}
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-primary-700">
        <SpeciesIcon species={report.animal} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-slate-900">
            {report.animal} needs help, {formatDistance(distanceKm)} from you
          </p>
          <UrgencyBadge urgency={report.urgency} />
          {!isRead && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-primary-700">
              <span className="h-2 w-2 rounded-full bg-primary-600" aria-hidden="true" />
              New
            </span>
          )}
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-slate-600">{report.description}</p>
        <p className="mt-1 text-xs text-slate-500">
          {report.locationLabel} · {timeAgo(report.createdAt)}
        </p>
      </div>
    </Link>
  );
}
