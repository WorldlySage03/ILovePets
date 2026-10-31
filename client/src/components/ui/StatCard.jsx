import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

const tones = {
  green: 'bg-emerald-100 text-emerald-700',
  blue: 'bg-sky-100 text-sky-700',
  amber: 'bg-amber-100 text-amber-700',
  red: 'bg-red-100 text-red-700',
  slate: 'bg-slate-100 text-slate-700',
};

// Number tile for dashboards. Optional `to` makes the whole tile a link.
export default function StatCard({ label, value, icon: Icon, tone = 'green', hint, to }) {
  const content = (
    <div className="flex items-center gap-4">
      {Icon && (
        <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', tones[tone])}>
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        {hint && <p className="truncate text-xs text-slate-500">{hint}</p>}
      </div>
    </div>
  );

  const classes = 'block rounded-xl border border-slate-200 bg-white p-5';

  return to ? (
    <Link to={to} className={cn(classes, 'hover:border-slate-300')}>
      {content}
    </Link>
  ) : (
    <div className={classes}>{content}</div>
  );
}
