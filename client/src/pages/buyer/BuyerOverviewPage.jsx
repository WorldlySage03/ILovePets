import { Link } from 'react-router-dom';
import { Bell, ClipboardList, Heart, MapPin, Siren } from 'lucide-react';
import AlertItem from '@/components/notifications/AlertItem';
import PetCard from '@/components/pets/PetCard';
import RequestStatusBadge from '@/components/pets/RequestStatusBadge';
import { Button, Card, EmptyState, PageHeader, StatCard } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useNotifications } from '@/context/NotificationContext';
import { usePets } from '@/context/PetsContext';
import { useReports } from '@/context/ReportsContext';
import { useRequests } from '@/context/RequestsContext';
import { useUserLocation } from '@/context/UserLocationContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { REQUEST_STATUS, RESCUE_ALERT_RADIUS_KM } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { firstName, timeAgo } from '@/utils/format';

export default function BuyerOverviewPage() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  const { location } = useUserLocation();
  const { favoriteIds } = useFavorites();
  const { publicPets } = usePets();
  const { requests } = useRequests();
  const { reports } = useReports();
  const { alerts, unreadCount, markRead } = useNotifications();

  const myRequests = requests.filter((item) => item.applicantId === user.id);
  const pendingRequests = myRequests.filter((item) => item.status === REQUEST_STATUS.PENDING).length;
  const myReports = reports.filter((item) => item.reporterId === user.id).length;
  const savedPets = publicPets.filter((pet) => favoriteIds.includes(pet.id));

  return (
    <>
      <PageHeader
        title={`Hello, ${firstName(user.name)}`}
        description="Here is what is happening with your pets and rescue alerts."
        actions={<Button to={ROUTES.pets}>Browse pets</Button>}
      />

      {!location && (
        <Card className="mb-6 border-primary-200 bg-primary-50">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary-700" aria-hidden="true" />
              <div>
                <p className="font-semibold text-primary-900">Save your location to get rescue alerts</p>
                <p className="text-sm text-primary-900">
                  We will tell you when an animal needs help within {RESCUE_ALERT_RADIUS_KM} km.
                </p>
              </div>
            </div>
            <Button to={ROUTES.account.profile}>Save location</Button>
          </div>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Saved pets" value={savedPets.length} icon={Heart} tone="red" to={ROUTES.buyer.favorites} />
        <StatCard
          label="Open requests"
          value={pendingRequests}
          icon={ClipboardList}
          tone="blue"
          to={ROUTES.buyer.requests}
        />
        <StatCard
          label="New rescue alerts"
          value={unreadCount}
          icon={Bell}
          tone="amber"
          to={ROUTES.account.notifications}
        />
        <StatCard label="Strays I reported" value={myReports} icon={Siren} tone="green" to={ROUTES.account.reports} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Rescue alerts near you</h2>
            <Link to={ROUTES.account.notifications} className="text-sm font-medium text-primary-700 hover:underline">
              View all
            </Link>
          </div>
          {alerts.length > 0 ? (
            <ul className="space-y-3">
              {alerts.slice(0, 3).map((alert) => (
                <li key={alert.id}>
                  <AlertItem alert={alert} onOpen={markRead} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={Bell}
              title="Nothing nearby"
              description={
                location
                  ? `No open reports within ${RESCUE_ALERT_RADIUS_KM} km right now.`
                  : 'Save your location to start receiving alerts.'
              }
            />
          )}
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Latest requests</h2>
            <Link to={ROUTES.buyer.requests} className="text-sm font-medium text-primary-700 hover:underline">
              View all
            </Link>
          </div>
          {myRequests.length > 0 ? (
            <ul className="space-y-3">
              {myRequests.slice(0, 3).map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="min-w-0">
                    <Link
                      to={ROUTES.petDetails(item.petId)}
                      className="truncate font-semibold text-slate-900 hover:text-primary-700"
                    >
                      {item.petName}
                    </Link>
                    <p className="text-xs text-slate-500">{timeAgo(item.createdAt)}</p>
                  </div>
                  <RequestStatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={ClipboardList}
              title="No requests yet"
              description="Send an adoption or purchase request from any pet page."
            />
          )}
        </section>
      </div>

      {savedPets.length > 0 && (
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Saved pets</h2>
            <Link to={ROUTES.buyer.favorites} className="text-sm font-medium text-primary-700 hover:underline">
              View all
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {savedPets.slice(0, 3).map((pet) => (
              <PetCard key={pet.id} pet={pet} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
