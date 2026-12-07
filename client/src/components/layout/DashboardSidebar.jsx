import { Link, NavLink } from 'react-router-dom';
import { ExternalLink, LogOut } from 'lucide-react';
import Logo from '@/components/common/Logo';
import { Avatar } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useMessages } from '@/context/MessagesContext';
import { useNotifications } from '@/context/NotificationContext';
import { useToast } from '@/context/ToastContext';
import { dashboardNav } from '@/config/navigation';
import { ROLES, ROLE_LABELS } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { cn } from '@/utils/cn';

// Admin gets a dark sidebar so the control panel feels distinct from buyer/seller.
const themes = {
  light: {
    root: 'border-r border-slate-200 bg-white',
    role: 'text-slate-500',
    link: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
    active: 'bg-primary-50 text-primary-800',
    divider: 'border-slate-200',
    name: 'text-slate-900',
    muted: 'text-slate-500',
    action: 'text-slate-600 hover:bg-slate-100',
  },
  dark: {
    root: 'bg-slate-900',
    role: 'text-slate-400',
    link: 'text-slate-300 hover:bg-slate-800 hover:text-white',
    active: 'bg-slate-800 text-white',
    divider: 'border-slate-800',
    name: 'text-white',
    muted: 'text-slate-400',
    action: 'text-slate-300 hover:bg-slate-800',
  },
};

export default function DashboardSidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const { unreadCount: unreadMessages } = useMessages();
  const toast = useToast();

  if (!user) return null;

  const theme = user.role === ROLES.ADMIN ? themes.dark : themes.light;
  const items = dashboardNav[user.role] ?? [];

  function handleLogout() {
    logout();
    toast.info('You have been logged out.');
  }

  return (
    <div className={cn('flex h-full flex-col', theme.root)}>
      <div className="px-5 pb-4 pt-5">
        <Logo tone={user.role === ROLES.ADMIN ? 'light' : 'dark'} />
        <p className={cn('mt-3 text-xs font-semibold uppercase tracking-wide', theme.role)}>
          {ROLE_LABELS[user.role]} panel
        </p>
      </div>

      <nav aria-label="Dashboard" className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {items.map(({ label, to, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium',
                isActive ? theme.active : theme.link
              )
            }
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="flex-1">{label}</span>
            {badge === 'alerts' && unreadCount > 0 && (
              <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
                {unreadCount}
              </span>
            )}
            {badge === 'messages' && unreadMessages > 0 && (
              <span className="rounded-full bg-primary-600 px-2 py-0.5 text-xs font-semibold text-white">
                {unreadMessages}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className={cn('space-y-1 border-t px-3 py-3', theme.divider)}>
        <Link
          to={ROUTES.home}
          onClick={onNavigate}
          className={cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium', theme.action)}
        >
          <ExternalLink className="h-5 w-5" aria-hidden="true" />
          Back to website
        </Link>
        <div className="flex items-center gap-3 px-3 py-2">
          <Avatar name={user.name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className={cn('truncate text-sm font-medium', theme.name)}>{user.name}</p>
            <p className={cn('truncate text-xs', theme.muted)}>{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            className={cn('rounded-lg p-2', theme.action)}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
