import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { ROUTES, roleHome } from '@/config/routes';

// Requires a logged-in user, optionally with one of the given roles.
// Client-side only: the Express API must repeat these checks.
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // While Firebase auth state is still resolving, don't redirect yet.
  if (loading) return null;

  if (!user) {
    return <Navigate to={ROUTES.login} replace state={{ from: location }} />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={roleHome(user.role)} replace />;
  }
  return <Outlet />;
}

// Login / register pages: logged-in users go straight to their dashboard.
export function GuestOnly() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={roleHome(user.role)} replace />;
  return <Outlet />;
}
