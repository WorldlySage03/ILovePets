import { Loader2, PawPrint } from 'lucide-react';
import { cn } from '@/utils/cn';

const spinnerSizes = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
};

export function Spinner({ size = 'md', label, className }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-slate-600', className)} role="status">
      <Loader2 className={cn('animate-spin text-primary-600', spinnerSizes[size])} aria-hidden="true" />
      {label ? <span className="text-sm font-medium">{label}</span> : <span className="sr-only">Loading…</span>}
    </span>
  );
}

export function PageLoader({
  title = 'Loading…',
  subtitle = 'Please wait a moment.',
  fullScreen = false,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center px-4 text-center',
        fullScreen ? 'min-h-[65vh] py-16' : 'py-16',
        className
      )}
      role="status"
      aria-live="polite"
    >
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-primary-200/70" aria-hidden="true" />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-primary-200 bg-primary-50 text-primary-700 shadow-sm">
          <PawPrint className="h-7 w-7 animate-pulse" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 text-base font-semibold text-slate-900">{title}</p>
      {subtitle && <p className="mt-1 max-w-sm text-sm text-slate-500">{subtitle}</p>}
    </div>
  );
}

export function InlineStatus({ title, subtitle, className }) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-xl border border-primary-200 bg-primary-50/80 px-4 py-3 text-sm text-primary-900',
        className
      )}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary-700" aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-medium">{title}</p>
        {subtitle && <p className="text-xs text-primary-800/80">{subtitle}</p>}
      </div>
    </div>
  );
}

export function CardSkeletonGrid({ count = 6, cols = 'sm:grid-cols-2 xl:grid-cols-3' }) {
  return (
    <div className={cn('grid gap-6', cols)} aria-busy="true" aria-label="Loading cards">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="aspect-[4/3] w-full animate-pulse bg-slate-200" />
          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200" />
              <div className="h-5 w-16 animate-pulse rounded-full bg-slate-200" />
            </div>
            <div className="h-3.5 w-1/2 animate-pulse rounded bg-slate-100" />
            <div className="flex items-center justify-between pt-2">
              <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 5 }) {
  return (
    <div
      className="overflow-hidden rounded-xl border border-slate-200 bg-white"
      aria-busy="true"
      aria-label="Loading table"
    >
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {Array.from({ length: columns }).map((_, idx) => (
            <div key={idx} className="h-3.5 w-20 animate-pulse rounded bg-slate-200" />
          ))}
        </div>
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div
            key={rowIdx}
            className="grid items-center gap-4 px-4 py-4"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }).map((__, colIdx) => (
              <div
                key={colIdx}
                className={cn(
                  'h-4 animate-pulse rounded bg-slate-200',
                  colIdx === 0 ? 'w-4/5' : 'w-2/3'
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ListSkeleton({ count = 4 }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading list">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="h-11 w-11 shrink-0 animate-pulse rounded-lg bg-slate-200" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
            <div className="h-6 w-20 shrink-0 animate-pulse rounded-full bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
