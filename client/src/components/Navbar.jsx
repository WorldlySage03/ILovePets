import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const dashboardPath =
    user?.role === 'seller' ? '/seller' : user?.role === 'admin' ? '/admin' : '/favorites';

  function handleLogout() {
    logout();
    setOpen(false);
    navigate('/');
  }

  const linkClass = ({ isActive }) =>
    'px-3 py-2 text-sm font-medium ' +
    (isActive ? 'text-primary-700' : 'text-slate-600 hover:text-slate-900');

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="text-lg font-semibold text-primary-700">
          ILovePets
        </Link>

        {/* desktop menu */}
        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/pets" className={linkClass}>Browse Pets</NavLink>
          <NavLink to="/report-stray" className={linkClass}>Report a Stray</NavLink>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link
                to={dashboardPath}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
              >
                {user.role === 'buyer' ? 'My Favorites' : 'Dashboard'}
              </Link>
              <button onClick={handleLogout} className="px-3 py-1.5 text-sm text-slate-600 hover:text-slate-900">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-1.5 text-sm text-slate-600 hover:text-slate-900">
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-primary-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-primary-700"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* mobile menu button */}
        <button
          onClick={() => setOpen(!open)}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm md:hidden"
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>

      {open && (
        <div className="flex flex-col border-t border-slate-200 px-4 py-3 md:hidden" onClick={() => setOpen(false)}>
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/pets" className={linkClass}>Browse Pets</NavLink>
          <NavLink to="/report-stray" className={linkClass}>Report a Stray</NavLink>
          {user ? (
            <>
              <Link to={dashboardPath} className="px-3 py-2 text-sm text-slate-600">
                {user.role === 'buyer' ? 'My Favorites' : 'Dashboard'}
              </Link>
              <button onClick={handleLogout} className="px-3 py-2 text-left text-sm text-slate-600">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 text-sm text-slate-600">Log in</Link>
              <Link to="/register" className="px-3 py-2 text-sm text-slate-600">Register</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
