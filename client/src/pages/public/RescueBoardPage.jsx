import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircleCheck, Clock, List, Map as MapIcon, Siren, Truck } from 'lucide-react';
import LocationChip from '@/components/location/LocationChip';
import GeoapifyMap from '@/components/maps/GeoapifyMap';
import ReportCard from '@/components/rescue/ReportCard';
import { Button, EmptyState, ListSkeleton, PageHeader, SegmentedControl, Select, StatCard, Switch } from '@/components/ui';
import { useReports } from '@/context/ReportsContext';
import { useUserLocation } from '@/context/UserLocationContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { CITIES } from '@/data/locations';
import { REPORT_STATUS, RESCUE_ALERT_RADIUS_KM, URGENCY_LEVELS } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { distanceKm } from '@/utils/geo';

const statusOptions = [
  { value: 'all', label: 'All' },
  { value: REPORT_STATUS.PENDING, label: 'Pending' },
  { value: REPORT_STATUS.IN_PROGRESS, label: 'In progress' },
  { value: REPORT_STATUS.RESCUED, label: 'Rescued' },
];

export default function RescueBoardPage() {
  useDocumentTitle('Rescue board');
  const navigate = useNavigate();
  const { reports, loading } = useReports();
  const { location } = useUserLocation();
  const [status, setStatus] = useState('all');
  const [urgency, setUrgency] = useState('');
  const [city, setCity] = useState('');
  const [nearMe, setNearMe] = useState(false);
  const [view, setView] = useState('list');

  const count = (value) => reports.filter((report) => report.status === value).length;

  const results = useMemo(
    () =>
      reports
        .map((report) => ({ report, km: location ? distanceKm(location, report.coords) : null }))
        .filter(({ report, km }) => {
          if (status !== 'all' && report.status !== status) return false;
          if (urgency && report.urgency !== urgency) return false;
          if (city && report.city !== city) return false;
          if (nearMe && location && km > RESCUE_ALERT_RADIUS_KM) return false;
          return true;
        }),
    [reports, location, status, urgency, city, nearMe]
  );

  function resetFilters() {
    setStatus('all');
    setUrgency('');
    setCity('');
    setNearMe(false);
  }

  return (
    <div className="container-page py-10">
      <PageHeader
        title="Rescue board"
        description="Every street-animal report and where it stands. Reports move from pending to rescued."
        actions={<Button to={ROUTES.reportStray}>Report a stray</Button>}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Waiting for help" value={count(REPORT_STATUS.PENDING)} icon={Clock} tone="amber" />
        <StatCard label="Rescue in progress" value={count(REPORT_STATUS.IN_PROGRESS)} icon={Truck} tone="blue" />
        <StatCard label="Rescued" value={count(REPORT_STATUS.RESCUED)} icon={CircleCheck} tone="green" />
      </div>

      <div className="mt-8 space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <SegmentedControl ariaLabel="Filter by status" options={statusOptions} value={status} onChange={setStatus} />
          <div className="grid gap-3 sm:grid-cols-2 lg:w-96">
            <Select
              aria-label="Filter by urgency"
              value={urgency}
              onChange={(event) => setUrgency(event.target.value)}
              options={URGENCY_LEVELS.map((level) => ({ value: level.value, label: level.label }))}
              placeholder="Any urgency"
            />
            <Select
              aria-label="Filter by city"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              options={CITIES}
              placeholder="All cities"
            />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          {location ? (
            <Switch
              checked={nearMe}
              onChange={setNearMe}
              label={`Only show reports within ${RESCUE_ALERT_RADIUS_KM} km of me`}
              description={`Using your saved location: ${location.label}`}
            />
          ) : (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-600">
                Save your location to see how far each report is and to filter by distance.
              </p>
              <LocationChip />
            </div>
          )}
        </div>
      </div>

      <section className="mt-6 min-w-0" aria-live="polite">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600">
            <span className="font-semibold text-slate-900">{results.length}</span>{' '}
            {results.length === 1 ? 'report' : 'reports'}
          </p>
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setView('list')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium ${
                view === 'list' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              <List className="h-4 w-4" aria-hidden="true" />
              List
            </button>
            <button
              type="button"
              onClick={() => setView('map')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium ${
                view === 'map' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              <MapIcon className="h-4 w-4" aria-hidden="true" />
              Map
            </button>
          </div>
        </div>

        {loading && reports.length === 0 ? (
          <ListSkeleton count={4} />
        ) : results.length > 0 ? (
          view === 'map' ? (
            <GeoapifyMap
              center={location ? { lat: location.lat, lng: location.lng } : undefined}
              markers={results
                .filter(({ report }) => report.coords)
                .map(({ report }) => ({
                  id: report.id,
                  lat: report.coords.lat,
                  lng: report.coords.lng,
                  title: `${report.animal} (${report.urgency})`,
                  subtitle: report.locationLabel,
                  actionLabel: 'View report',
                  onOpen: () => navigate(ROUTES.rescueDetails(report.id)),
                  color:
                    report.urgency === 'critical'
                      ? '#d92d20'
                      : report.urgency === 'high'
                        ? '#e5642d'
                        : report.urgency === 'medium'
                          ? '#c77700'
                          : '#64748b',
                }))}
              className="h-72 w-full rounded-xl border border-slate-200 sm:h-[28rem]"
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {results.map(({ report, km }) => (
                <ReportCard key={report.id} report={report} distanceKm={km} />
              ))}
            </div>
          )
        ) : (
          <EmptyState icon={Siren} title="No reports match" description="Try changing or clearing the filters.">
            <Button variant="outline" onClick={resetFilters}>
              Clear filters
            </Button>
          </EmptyState>
        )}
      </section>
    </div>
  );
}
