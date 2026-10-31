import { cn } from '@/utils/cn';

// On/off toggle. Accessible as a switch; `label` and `description` are shown beside it.
export default function Switch({ checked, onChange, label, description, className }) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div>
        <p className="text-sm font-medium text-slate-900">{label}</p>
        {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full',
          checked ? 'bg-primary-600' : 'bg-slate-300'
        )}
      >
        <span
          className={cn(
            'inline-block h-5 w-5 rounded-full bg-white',
            checked ? 'translate-x-5' : 'translate-x-0.5'
          )}
        />
      </button>
    </div>
  );
}
