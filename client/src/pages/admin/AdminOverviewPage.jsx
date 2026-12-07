import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, Clock, ShieldCheck, Siren, Users } from 'lucide-react';
import ListingTypeBadge from '@/components/pets/ListingTypeBadge';
import PetImage from '@/components/pets/PetImage';
import ReportCard from '@/components/rescue/ReportCard';
import { Avatar, Badge, Button, EmptyState, PageHeader, PageLoader, StatCard } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { usePets } from '@/context/PetsContext';
import { useReports } from '@/context/ReportsContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { MODERATION, REPORT_STATUS } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { formatDate } from '@/utils/format';

export default function AdminOverviewPage() {
  useDocumentTitle('Admin dashboard');
  const { fetchUsers } = useAuth();
  const { pets, fetchAdminPets, setModeration } = usePets();
  const { reports } = useReports();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyPetId, setBusyPetId] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [usersData] = await Promise.all([fetchUsers(), fetchAdminPets()]);
        if (!cancelled) setUsers(usersData);
      } catch {
        if (!cancelled) setUsers([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [fetchUsers, fetchAdminPets]);

  const pending = pets.filter((pet) => pet.moderationStatus === MODERATION.PENDING);
  const live = pets.filter((pet) => pet.moderationStatus === MODERATION.APPROVED).length;
  const open = reports.filter((report) => report.status !== REPORT_STATUS.RESCUED);
  const rescued = reports.length - open.length;
  const urgent = open.filter((report) => report.urgency === 'high');
  const newestUsers = [...users]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4);

  async function decide(pet, status) {
    setBusyPetId(`${pet.id}:${status}`);
    try {
      await setModeration(pet.id, status);
      toast.success(
        status === MODERATION.APPROVED ? `${pet.name} is now live.` : `${pet.name} was hidden.`
      );
    } catch {
      toast.error('Could not update listing. Please try again.');
    } finally {
      setBusyPetId('');
    }
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Admin overview" description="Moderate listings, manage people and keep rescues moving." />
        <PageLoader title="Loading admin dashboard…" subtitle="Fetching users, listings, and rescue updates." />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Admin overview" description="Moderate listings, manage people and keep rescues moving." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Users" value={users.length} icon={Users} tone="slate" to={ROUTES.admin.users} />
        <StatCard label="Live listings" value={live} icon={ShieldCheck} tone="green" to={ROUTES.admin.listings} />
        <StatCard label="Awaiting approval" value={pending.length} icon={Clock} tone="amber" to={ROUTES.admin.listings} />
        <StatCard label="Open rescues" value={open.length} icon={Siren} tone="red" to={ROUTES.admin.rescue} />
        <StatCard label="Rescued" value={rescued} icon={CircleCheck} tone="blue" to={ROUTES.admin.rescue} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Moderation queue</h2>
            <Link to={ROUTES.admin.listings} className="text-sm font-medium text-primary-700 hover:underline">
              All listings
            </Link>
          </div>
          {pending.length > 0 ? (
            <ul className="space-y-3">
              {pending.slice(0, 4).map((pet) => (
                <li key={pet.id} className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-3">
                    <PetImage pet={pet} className="h-12 w-12 shrink-0 rounded-lg" iconClassName="h-6 w-6" />
                    <div className="min-w-0 flex-1">
                      <Link to={ROUTES.petDetails(pet.id)} className="block truncate font-semibold text-slate-900 hover:text-primary-700">
                        {pet.name}
                      </Link>
                      <p className="truncate text-xs text-slate-500">
                        by {pet.sellerName} · {pet.city}
                      </p>
                    </div>
                    <ListingTypeBadge type={pet.listingType} />
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      loading={busyPetId === `${pet.id}:${MODERATION.APPROVED}`}
                      loadingText="Approving…"
                      disabled={Boolean(busyPetId)}
                      onClick={() => decide(pet, MODERATION.APPROVED)}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      loading={busyPetId === `${pet.id}:${MODERATION.HIDDEN}`}
                      loadingText="Hiding…"
                      disabled={Boolean(busyPetId)}
                      onClick={() => decide(pet, MODERATION.HIDDEN)}
                    >
                      Hide
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={ShieldCheck} title="Queue is empty" description="Every listing has been reviewed." />
          )}
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Urgent open reports</h2>
            <Link to={ROUTES.admin.rescue} className="text-sm font-medium text-primary-700 hover:underline">
              Manage rescues
            </Link>
          </div>
          {urgent.length > 0 ? (
            <div className="space-y-3">
              {urgent.slice(0, 3).map((report) => (
                <ReportCard key={report.id} report={report} />
              ))}
            </div>
          ) : (
            <EmptyState icon={Siren} title="No urgent reports" description="High-urgency reports will show up here." />
          )}
        </section>
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Newest users</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {newestUsers.map((person) => (
            <li key={person.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <Avatar name={person.name} />
              <div className="min-w-0">
                <p className="truncate font-medium text-slate-900">{person.name}</p>
                <p className="truncate text-xs text-slate-500">Joined {formatDate(person.createdAt)}</p>
                <Badge className="mt-1">{person.role}</Badge>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
