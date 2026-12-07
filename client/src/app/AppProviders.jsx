import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import { UserLocationProvider } from '@/context/UserLocationContext';
import { PetsProvider } from '@/context/PetsContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { ReportsProvider } from '@/context/ReportsContext';
import { RequestsProvider } from '@/context/RequestsContext';
import { NotificationProvider } from '@/context/NotificationContext';

export default function AppProviders({ children }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <UserLocationProvider>
          <PetsProvider>
            <FavoritesProvider>
              <ReportsProvider>
                <RequestsProvider>
                  <NotificationProvider>{children}</NotificationProvider>
                </RequestsProvider>
              </ReportsProvider>
            </FavoritesProvider>
          </PetsProvider>
        </UserLocationProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
