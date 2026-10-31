import { cn } from '@/utils/cn';
import { getInitials } from '@/utils/format';

const sizes = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
};

export default function Avatar({ name, size = 'md', className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-primary-100 font-semibold text-primary-800',
        sizes[size],
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}
