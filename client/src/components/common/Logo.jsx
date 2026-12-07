import { Link } from 'react-router-dom';
import logoImg from '@/assets/logo.png';
import { ROUTES } from '@/config/routes';
import { cn } from '@/utils/cn';

// tone="light" is for dark backgrounds.
export default function Logo({ tone = 'dark', className }) {
  const light = tone === 'light';
  return (
    <Link to={ROUTES.home} className={cn('inline-flex items-center', className)} aria-label="ILovePets home">
      <img
        src={logoImg}
        alt="ILovePets"
        className={cn('h-9 w-auto shrink-0 object-contain', light && 'brightness-0 invert')}
      />
    </Link>
  );
}
