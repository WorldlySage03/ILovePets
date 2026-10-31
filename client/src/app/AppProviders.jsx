import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import { UserLocationProvider } from '@/context/UserLocationContext';
import { PetsProvider } from '@/context/PetsContext';
import { ReportsProvider } from '@/context/ReportsContext';
import { RequestsProvider } from '@/context/RequestsContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { NotificationProvider } from '@/context/NotificationContext';

// Order matters: providers lower in the list read from the ones above them.
export default function AppProviders({ children }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <UserLocationProvider>
          <PetsProvider>
            <ReportsProvider>
              <RequestsProvider>
                <FavoritesProvider>
                  <NotificationProvider>{children}</NotificationProvider>
                </FavoritesProvider>
              </RequestsProvider>
            </ReportsProvider>
          </PetsProvider>
        </UserLocationProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
