import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import { REPORT_STATUS_ORDER } from '@/config/constants';

const steps = [
  { key: 'pending', label: 'Reported' },
  { key: 'in-progress', label: 'Rescue in progress' },
  { key: 'rescued', label: 'Rescued' },
];

// Three-step progress indicator: pending -> in-progress -> rescued.
export default function StatusStepper({ status }) {
  const current = REPORT_STATUS_ORDER.indexOf(status);

  return (
    <ol className="flex items-start overflow-hidden" aria-label="Rescue progress">
      {steps.map((step, index) => {
        const done = index <= current;
        return (
          <li
            key={step.key}
            className="relative flex flex-1 flex-col items-center text-center"
            aria-current={index === current ? 'step' : undefined}
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute left-[-50%] top-4 h-0.5 w-full',
                  index <= current ? 'bg-primary-600' : 'bg-slate-200'
                )}
              />
            )}
            <span
              className={cn(
                'relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-semibold',
                done ? 'border-primary-600 bg-primary-600 text-white' : 'border-slate-300 bg-white text-slate-400'
              )}
            >
              {done ? <Check className="h-4 w-4" aria-hidden="true" /> : index + 1}
            </span>
            <span className={cn('mt-2 text-xs font-medium sm:text-sm', done ? 'text-slate-900' : 'text-slate-400')}>
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
