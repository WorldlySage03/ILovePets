import { Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

const variants = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700 disabled:hover:bg-primary-600',
  dark: 'bg-slate-900 text-white hover:bg-slate-800',
  outline: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  dangerOutline: 'border border-red-300 bg-white text-red-700 hover:bg-red-50',
  light: 'bg-white text-primary-800 hover:bg-primary-50',
};

const sizes = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

// Renders a <Link> when `to` is set, an <a> when `href` is set, otherwise a <button>.
export default function Button({
  to,
  href,
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingText,
  disabled = false,
  className,
  children,
  ...props
}) {
  const isDisabled = disabled || loading;
  const classes = cn(
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-medium transition-opacity disabled:cursor-not-allowed disabled:opacity-60',
    variants[variant],
    sizes[size],
    className
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    const external = /^https?:/.test(href);
    return (
      <a
        href={href}
        className={classes}
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <button type="button" disabled={isDisabled} aria-busy={loading || undefined} className={classes} {...props}>
      {loading && <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />}
      {loading && loadingText ? loadingText : children}
    </button>
  );
}
