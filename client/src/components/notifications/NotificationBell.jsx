import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext';
import { ROUTES } from '@/config/routes';

// Bell with the number of unread rescue alerts. Links to the alerts page.
export default function NotificationBell() {
  const { unreadCount } = useNotifications();

  return (
    <Link
      to={ROUTES.account.notifications}
      aria-label={unreadCount ? `Rescue alerts, ${unreadCount} unread` : 'Rescue alerts'}
      className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
    >
      <Bell className="h-5 w-5" aria-hidden="true" />
      {unreadCount > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white">
          {unreadCount}
        </span>
      )}
    </Link>
  );
}
