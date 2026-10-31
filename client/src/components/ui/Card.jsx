import { cn } from '@/utils/cn';

export default function Card({ padded = true, className, children, ...props }) {
  return (
    <div
      className={cn('rounded-xl border border-slate-200 bg-white', padded && 'p-5 sm:p-6', className)}
      {...props}
    >
      {children}
    </div>
  );
}
