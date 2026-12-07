import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { get, patch } from '../services/api.js';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

const defaultNotificationValue = {
  alerts: [],
  unreadCount: 0,
  alertsEnabled: false,
  loading: false,
  markRead: async () => {},
  markAllRead: async () => {},
  countPeopleToAlert: () => 0,
  loadAlerts: async () => {},
};

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadAlerts = useCallback(async () => {
    if (!user) {
      setAlerts([]);
      setUnreadCount(0);
      return;
    }
    setLoading(true);
    try {
      const data = await get('/notifications');
      const notifications = data.data ?? [];
      const mapped = notifications.map((n) => ({
        id: String(n._id ?? n.id),
        type: n.type,
        title: n.title,
        body: n.body,
        link: n.link || '/account/notifications',
        isRead: Boolean(n.isRead),
        createdAt: n.createdAt,
      }));
      setAlerts(mapped);
      setUnreadCount(mapped.filter((a) => !a.isRead).length);
    } catch {
      setAlerts([]);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const markRead = useCallback(async (id) => {
    const targetId = String(id);
    try {
      await patch(`/notifications/${targetId}/read`);
      setAlerts((current) =>
        current.map((a) => {
          if (a.id === targetId && !a.isRead) {
            setUnreadCount((prev) => Math.max(0, prev - 1));
            return { ...a, isRead: true };
          }
          return a;
        })
      );
    } catch {
      // ignore
    }
  }, []);

  const markAllRead = useCallback(async () => {
    try {
      await patch('/notifications/read-all');
      setAlerts((current) => current.map((a) => ({ ...a, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  }, []);

  const countPeopleToAlert = useCallback(() => 0, []);

  const alertsEnabled = user?.notificationPrefs?.nearbyRescue !== false;

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const value = useMemo(
    () => ({
      alerts,
      unreadCount,
      alertsEnabled,
      loading,
      markRead,
      markAllRead,
      countPeopleToAlert,
      loadAlerts,
    }),
    [alerts, unreadCount, alertsEnabled, loading, markRead, markAllRead, countPeopleToAlert, loadAlerts]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  return context ?? defaultNotificationValue;
}
