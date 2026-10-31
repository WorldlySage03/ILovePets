import { useId } from 'react';
import { cn } from '@/utils/cn';
import Field, { controlBorder, controlClass } from './Field';

export default function Textarea({ label, hint, error, required, id, className, rows = 4, ...props }) {
  const autoId = useId();
  const textareaId = id ?? autoId;

  return (
    <Field label={label} htmlFor={textareaId} hint={hint} error={error} required={required} className={className}>
      <textarea
        id={textareaId}
        rows={rows}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined}
        className={cn(controlClass, controlBorder(error))}
        {...props}
      />
    </Field>
  );
}
