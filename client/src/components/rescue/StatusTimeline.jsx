import ReportStatusBadge from './ReportStatusBadge';
import { formatDateTime } from '@/utils/format';

// Vertical list of status changes, oldest first.
export default function StatusTimeline({ updates }) {
  return (
    <ol className="space-y-4">
      {updates.map((update, index) => (
        <li key={`${update.at}-${index}`} className="flex gap-3">
          <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-primary-600" aria-hidden="true" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <ReportStatusBadge status={update.status} />
              <span className="text-xs text-slate-500">
                {formatDateTime(update.at)} · {update.by}
              </span>
            </div>
            {update.note && <p className="mt-1 text-sm text-slate-700">{update.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
