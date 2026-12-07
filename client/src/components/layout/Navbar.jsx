import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Heart, Menu, MessageSquare, X } from 'lucide-react';
import Logo from '@/components/common/Logo';
import LocationChip from '@/components/location/LocationChip';
import NotificationBell from '@/components/notifications/NotificationBell';
import UserMenu from './UserMenu';
import { Button } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useMessages } from '@/context/MessagesContext';
import { publicNav } from '@/config/navigation';
import { ROLES } from '@/config/constants';
import { ROUTES, roleHome } from '@/config/routes';
import { cn } from '@/utils/cn';

const linkClass = ({ isActive }) =>
  cn(
    'rounded-lg px-3 py-2 text-sm font-medium',
    isActive ? 'bg-primary-50 text-primary-800' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  );

export default function Navbar() {
  const { user } = useAuth();
  const { favoriteIds, loadFavoriteIds } = useFavorites();
  const { unreadCount: unreadMessages } = useMessages();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    loadFavoriteIds();
  }, [loadFavoriteIds]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="container-page flex h-16 items-center gap-4">
        <Logo />

        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 lg:flex">
          {publicNav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <LocationChip className="hidden md:inline-flex" />

          {user && <NotificationBell />}

          {(user?.role === ROLES.BUYER || user?.role === ROLES.SELLER) && (
            <Link
              to={ROUTES.messages}
              aria-label={`Messages (${unreadMessages} unread)`}
              className="relative hidden h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 sm:flex"
            >
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
              {unreadMessages > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary-600 px-1 text-[10px] font-semibold text-white">
                  {unreadMessages}
                </span>
              )}
            </Link>
          )}

          {user?.role === ROLES.BUYER && (
            <Link
              to={ROUTES.buyer.favorites}
              aria-label={`Saved pets (${favoriteIds.length})`}
              className="relative hidden h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 sm:flex"
            >
              <Heart className="h-5 w-5" aria-hidden="true" />
              {favoriteIds.length > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary-600 px-1 text-[10px] font-semibold text-white">
                  {favoriteIds.length}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <UserMenu />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button to={ROUTES.login} variant="ghost">
                Log in
              </Button>
              <Button to={ROUTES.register}>Sign up</Button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            {menuOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-200 bg-white lg:hidden">
          <div className="container-page space-y-4 py-4">
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {publicNav.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                  {item.label}
                </NavLink>
              ))}
              {user?.role === ROLES.BUYER && (
                <NavLink to={ROUTES.buyer.favorites} className={linkClass}>
                  Saved pets ({favoriteIds.length})
                </NavLink>
              )}
              {(user?.role === ROLES.BUYER || user?.role === ROLES.SELLER) && (
                <NavLink to={ROUTES.messages} className={linkClass}>
                  Messages {unreadMessages > 0 ? `(${unreadMessages})` : ''}
                </NavLink>
              )}
              {user && (
                <NavLink to={roleHome(user.role)} className={linkClass}>
                  My dashboard
                </NavLink>
              )}
            </nav>
            <LocationChip className="max-w-full" />
            {!user && (
              <div className="grid grid-cols-2 gap-2">
                <Button to={ROUTES.login} variant="outline">
                  Log in
                </Button>
                <Button to={ROUTES.register}>Sign up</Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
