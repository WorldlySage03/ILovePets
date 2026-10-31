import { useId } from 'react';
import { cn } from '@/utils/cn';

export default function Checkbox({ label, className, id, ...props }) {
  const autoId = useId();
  const checkboxId = id ?? autoId;

  return (
    <label htmlFor={checkboxId} className={cn('flex cursor-pointer items-center gap-2 text-sm text-slate-700', className)}>
      <input
        id={checkboxId}
        type="checkbox"
        className="h-4 w-4 rounded border-slate-300 accent-primary-600"
        {...props}
      />
      {label}
    </label>
  );
}
