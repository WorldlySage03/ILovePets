import { BellOff, BellRing, MapPin } from 'lucide-react';
import AlertItem from '@/components/notifications/AlertItem';
import { Button, EmptyState, PageHeader } from '@/components/ui';
import { useNotifications } from '@/context/NotificationContext';
import { useUserLocation } from '@/context/UserLocationContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { RESCUE_ALERT_RADIUS_KM } from '@/config/constants';
import { ROUTES } from '@/config/routes';

export default function NotificationsPage() {
  useDocumentTitle('Rescue alerts');
  const { alerts, unreadCount, alertsEnabled, markRead, markAllRead } = useNotifications();
  const { location } = useUserLocation();

  let body;
  if (!alertsEnabled) {
    body = (
      <EmptyState
        icon={BellOff}
        title="Rescue alerts are turned off"
        description="Turn them on in your profile to hear about animals that need help near you."
      >
        <Button to={ROUTES.account.profile}>Open profile settings</Button>
      </EmptyState>
    );
  } else if (!location) {
    body = (
      <EmptyState
        icon={MapPin}
        title="Save your location to get alerts"
        description={`We alert you about animals within ${RESCUE_ALERT_RADIUS_KM} km of your saved location.`}
      >
        <Button to={ROUTES.account.profile}>Save my location</Button>
      </EmptyState>
    );
  } else if (alerts.length === 0) {
    body = (
      <EmptyState
        icon={BellRing}
        title="No animals need help near you"
        description={`There are no open reports within ${RESCUE_ALERT_RADIUS_KM} km of ${location.label} right now.`}
      >
        <Button to={ROUTES.rescue} variant="outline">
          View the rescue board
        </Button>
      </EmptyState>
    );
  } else {
    body = (
      <ul className="space-y-3">
        {alerts.map((alert) => (
          <li key={alert.id}>
            <AlertItem alert={alert} onOpen={markRead} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <>
      <PageHeader
        title="Rescue alerts"
        description={
          location
            ? `Open reports within ${RESCUE_ALERT_RADIUS_KM} km of ${location.label}.`
            : `Open reports within ${RESCUE_ALERT_RADIUS_KM} km of your saved location.`
        }
        actions={
          unreadCount > 0 && (
            <Button variant="outline" onClick={markAllRead}>
              Mark all as read
            </Button>
          )
        }
      />
      {body}
    </>
  );
}
