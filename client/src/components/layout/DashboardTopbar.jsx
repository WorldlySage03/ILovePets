import { Menu } from 'lucide-react';
import LocationChip from '@/components/location/LocationChip';
import NotificationBell from '@/components/notifications/NotificationBell';
import UserMenu from './UserMenu';

export default function DashboardTopbar({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-slate-200 bg-white px-3 sm:gap-3 sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open menu"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden"
      >
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>

      <LocationChip className="min-w-0 max-w-[10.5rem] sm:max-w-[14rem]" />

      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
        <NotificationBell />
        <UserMenu />
      </div>
    </header>
  );
}
