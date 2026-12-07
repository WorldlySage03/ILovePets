import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import { UserLocationProvider } from '@/context/UserLocationContext';
import { PetsProvider } from '@/context/PetsContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { ReportsProvider } from '@/context/ReportsContext';
import { RequestsProvider } from '@/context/RequestsContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { MessagesProvider } from '@/context/MessagesContext';

export default function AppProviders({ children }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <UserLocationProvider>
          <PetsProvider>
            <FavoritesProvider>
              <ReportsProvider>
                <RequestsProvider>
                  <NotificationProvider>
                    <MessagesProvider>{children}</MessagesProvider>
                  </NotificationProvider>
                </RequestsProvider>
              </ReportsProvider>
            </FavoritesProvider>
          </PetsProvider>
        </UserLocationProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
