import { createContext, useCallback, useContext, useMemo } from 'react';
import usePersistedState from '@/hooks/usePersistedState';
import { useAuth } from './AuthContext';
import { useUserLocation } from './UserLocationContext';
import { useReports } from './ReportsContext';
import { REPORT_STATUS, RESCUE_ALERT_RADIUS_KM, ROLES } from '@/config/constants';
import { distanceKm, isWithinRadius } from '@/utils/geo';

// Rescue alerts are derived from reports + the user's saved location:
// an open report within RESCUE_ALERT_RADIUS_KM of the saved location is an alert.
// The backend will do the same match on the server (geo query) and push the result.

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user, users } = useAuth();
  const { location } = useUserLocation();
  const { reports } = useReports();
  const [readByUser, setReadByUser] = usePersistedState('alerts-read', {});

  const alertsEnabled = Boolean(user) && user.alertsEnabled !== false;
  const readIds = useMemo(() => (user ? readByUser[user.id] ?? [] : []), [user, readByUser]);

  const alerts = useMemo(() => {
    if (!alertsEnabled || !location) return [];
    return reports
      .filter((report) => report.status !== REPORT_STATUS.RESCUED && report.reporterId !== user.id)
      .map((report) => ({ report, distanceKm: distanceKm(location, report.coords) }))
      .filter((item) => item.distanceKm <= RESCUE_ALERT_RADIUS_KM)
      .map((item) => ({ ...item, id: item.report.id, isRead: readIds.includes(item.report.id) }));
  }, [alertsEnabled, location, reports, user, readIds]);

  const unreadCount = alerts.filter((item) => !item.isRead).length;

  const markRead = useCallback(
    (id) => {
      if (!user || readIds.includes(id)) return;
      setReadByUser((current) => ({ ...current, [user.id]: [...readIds, id] }));
    },
    [user, readIds, setReadByUser]
  );

  const markAllRead = useCallback(() => {
    if (!user) return;
    setReadByUser((current) => ({ ...current, [user.id]: alerts.map((item) => item.id) }));
  }, [user, alerts, setReadByUser]);

  // How many registered people a report at `coords` would alert (used by the report form).
  const countPeopleToAlert = useCallback(
    (coords) =>
      users.filter(
        (item) =>
          item.role !== ROLES.ADMIN &&
          item.status === 'active' &&
          item.alertsEnabled !== false &&
          item.id !== user?.id &&
          item.location &&
          isWithinRadius(item.location, coords, RESCUE_ALERT_RADIUS_KM)
      ).length,
    [users, user]
  );

  const value = useMemo(
    () => ({ alerts, unreadCount, alertsEnabled, markRead, markAllRead, countPeopleToAlert }),
    [alerts, unreadCount, alertsEnabled, markRead, markAllRead, countPeopleToAlert]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  return useContext(NotificationContext);
}
