import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, LogOut, CircleUser, Bell, MessageSquare } from 'lucide-react';
import { Avatar, Badge } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import useClickOutside from '@/hooks/useClickOutside';
import { ROLES, ROLE_LABELS } from '@/config/constants';
import { ROUTES, roleHome } from '@/config/routes';
import { firstName } from '@/utils/format';

// Avatar button with a dropdown: dashboard, profile, alerts, log out.
export default function UserMenu() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useClickOutside(ref, () => setOpen(false));

  if (!user) return null;

  const itemClass = 'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100';

  function handleLogout() {
    setOpen(false);
    logout();
    toast.info('You have been logged out.');
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full p-1 pr-2 hover:bg-slate-100"
      >
        <Avatar name={user.name} size="sm" />
        <span className="hidden max-w-[8rem] truncate text-sm font-medium text-slate-700 sm:block">
          {firstName(user.name)}
        </span>
        <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
        >
          <div className="border-b border-slate-100 px-3 py-3">
            <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
            <Badge tone="green" className="mt-2">
              {ROLE_LABELS[user.role]}
            </Badge>
          </div>
          <div className="py-1">
            <Link to={roleHome(user.role)} role="menuitem" onClick={() => setOpen(false)} className={itemClass}>
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Dashboard
            </Link>
            {(user.role === ROLES.BUYER || user.role === ROLES.SELLER) && (
              <Link to={ROUTES.messages} role="menuitem" onClick={() => setOpen(false)} className={itemClass}>
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                Messages
              </Link>
            )}
            <Link to={ROUTES.account.notifications} role="menuitem" onClick={() => setOpen(false)} className={itemClass}>
              <Bell className="h-4 w-4" aria-hidden="true" />
              Notifications
            </Link>
            <Link to={ROUTES.account.profile} role="menuitem" onClick={() => setOpen(false)} className={itemClass}>
              <CircleUser className="h-4 w-4" aria-hidden="true" />
              Profile &amp; location
            </Link>
          </div>
          <div className="border-t border-slate-100 pt-1">
            <button type="button" role="menuitem" onClick={handleLogout} className={itemClass}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
