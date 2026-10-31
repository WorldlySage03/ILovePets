import { useId } from 'react';
import { cn } from '@/utils/cn';
import Field, { controlBorder, controlClass } from './Field';

// options: array of strings or { value, label }
export default function Select({
  label,
  hint,
  error,
  required,
  id,
  className,
  selectClassName,
  options = [],
  placeholder,
  ...props
}) {
  const autoId = useId();
  const selectId = id ?? autoId;

  return (
    <Field label={label} htmlFor={selectId} hint={hint} error={error} required={required} className={className}>
      <select
        id={selectId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined}
        className={cn(controlClass, controlBorder(error), selectClassName)}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => {
          const value = typeof option === 'string' ? option : option.value;
          const text = typeof option === 'string' ? option : option.label;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
    </Field>
  );
}
