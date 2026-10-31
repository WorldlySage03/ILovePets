import { Link } from 'react-router-dom';
import { PawPrint } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { cn } from '@/utils/cn';

// tone="light" is for dark backgrounds.
export default function Logo({ tone = 'dark', className }) {
  const light = tone === 'light';
  return (
    <Link to={ROUTES.home} className={cn('inline-flex items-center gap-2', className)} aria-label="ILovePets home">
      <span
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-lg',
          light ? 'bg-white text-primary-700' : 'bg-primary-600 text-white'
        )}
      >
        <PawPrint className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className={cn('text-lg font-bold tracking-tight', light ? 'text-white' : 'text-slate-900')}>
        ILovePets
      </span>
    </Link>
  );
}
