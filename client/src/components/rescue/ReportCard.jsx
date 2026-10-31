import { Link } from 'react-router-dom';
import { Clock, MapPin } from 'lucide-react';
import ReportStatusBadge from './ReportStatusBadge';
import UrgencyBadge from './UrgencyBadge';
import SpeciesIcon from '@/components/pets/SpeciesIcon';
import { ROUTES } from '@/config/routes';
import { formatDistance } from '@/utils/geo';
import { timeAgo } from '@/utils/format';

// Card for one stray report. `distanceKm` is shown when the viewer has a saved location.
export default function ReportCard({ report, distanceKm }) {
  return (
    <Link
      to={ROUTES.rescueDetails(report.id)}
      className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4 hover:border-slate-300"
    >
      {report.photo ? (
        <img src={report.photo} alt="" className="h-20 w-20 shrink-0 rounded-lg object-cover" />
      ) : (
        <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
          <SpeciesIcon species={report.animal} className="h-9 w-9" />
        </span>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-slate-900">{report.animal} needs help</h3>
          <UrgencyBadge urgency={report.urgency} />
          <ReportStatusBadge status={report.status} />
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-slate-600">{report.description}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {report.locationLabel}
            {distanceKm !== null && distanceKm !== undefined && ` · ${formatDistance(distanceKm)} away`}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {timeAgo(report.createdAt)}
          </span>
        </div>
      </div>
    </Link>
  );
}
