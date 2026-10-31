import { useId } from 'react';
import { cn } from '@/utils/cn';
import Field, { controlBorder, controlClass } from './Field';

export default function Input({ label, hint, error, required, id, className, inputClassName, ...props }) {
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <Field label={label} htmlFor={inputId} hint={hint} error={error} required={required} className={className}>
      <input
        id={inputId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        className={cn(controlClass, controlBorder(error), inputClassName)}
        {...props}
      />
    </Field>
  );
}
