import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  Heart,
  MapPin,
  Search,
  ShoppingBag,
  Siren,
  Store,
} from 'lucide-react';
import PetCard from '@/components/pets/PetCard';
import ReportCard from '@/components/rescue/ReportCard';
import { Button, CardSkeletonGrid, EmptyState, ListSkeleton, SegmentedControl, Select } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { usePets } from '@/context/PetsContext';
import { useReports } from '@/context/ReportsContext';
import { useUserLocation } from '@/context/UserLocationContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { LISTING_TYPES, REPORT_STATUS, RESCUE_ALERT_RADIUS_KM, SPECIES } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { distanceKm } from '@/utils/geo';

const featureCards = [
  {
    icon: Heart,
    tone: 'bg-emerald-100 text-emerald-700',
    title: 'Adopt for free',
    text: 'Meet rescued pets from shelters and rescuers. Message them on WhatsApp to start the adoption.',
    to: `${ROUTES.pets}?type=adoption`,
    action: 'See adoptable pets',
  },
  {
    icon: ShoppingBag,
    tone: 'bg-sky-100 text-sky-700',
    title: 'Buy or sell directly',
    text: 'Compare prices in BDT, check medical records and contact the seller. No middleman, no fees.',
    to: `${ROUTES.pets}?type=sale`,
    action: 'Browse pets for sale',
  },
  {
    icon: Siren,
    tone: 'bg-red-100 text-red-700',
    title: 'Rescue a street animal',
    text: 'Report an injured or abandoned animal and follow the rescue from pending to rescued.',
    to: ROUTES.reportStray,
    action: 'Report a stray',
  },
];

const alertSteps = [
  'Save your location once from your profile.',
  'Someone reports an animal in need near you.',
  `You get an alert if it is within ${RESCUE_ALERT_RADIUS_KM} km, with the distance and urgency.`,
];

export default function HomePage() {
  useDocumentTitle();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { publicPets, loading: petsLoading, ensurePublicPets } = usePets();
  const { reports, loading: reportsLoading } = useReports();
  const { location } = useUserLocation();

  useEffect(() => {
    ensurePublicPets().catch(() => {});
  }, [ensurePublicPets]);

  const [query, setQuery] = useState('');
  const [species, setSpecies] = useState('');
  const [tab, setTab] = useState('all');

  const stats = [
    {
      label: 'Pets to adopt',
      value: publicPets.filter((pet) => pet.listingType === LISTING_TYPES.ADOPTION).length,
      icon: Heart,
      tone: 'bg-emerald-100 text-emerald-700',
    },
    {
      label: 'Pets for sale',
      value: publicPets.filter((pet) => pet.listingType === LISTING_TYPES.SALE).length,
      icon: ShoppingBag,
      tone: 'bg-sky-100 text-sky-700',
    },
    {
      label: 'Animals rescued',
      value: reports.filter((report) => report.status === REPORT_STATUS.RESCUED).length,
      icon: Siren,
      tone: 'bg-amber-100 text-amber-700',
    },
    {
      label: 'Cities with pets',
      value: new Set(publicPets.map((pet) => pet.city)).size,
      icon: MapPin,
      tone: 'bg-slate-100 text-slate-700',
    },
  ];

  const latestPets = publicPets.filter((pet) => tab === 'all' || pet.listingType === tab).slice(0, 4);
  const openReports = reports.filter((report) => report.status !== REPORT_STATUS.RESCUED).slice(0, 3);

  function handleSearch(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (species) params.set('species', species);
    navigate(`${ROUTES.pets}${params.toString() ? `?${params}` : ''}`);
  }

  return (
    <>
      {/* Hero */}
      <section className="border-b border-primary-100 bg-primary-50">
        <div className="container-page grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.2fr_1fr] lg:py-20">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm font-medium text-primary-800">
              <BellRing className="h-4 w-4" aria-hidden="true" />
              Adopt, buy, sell and rescue in one place
            </p>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Find a pet to love.
              <br />
              <span className="text-primary-700">Help a stray in need.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">
              ILovePets brings pet adoption, pet sales and street-animal rescue together for Bangladesh, with
              reviewed listings and alerts for animals near you.
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-8 flex max-w-2xl flex-col gap-2 rounded-xl border border-slate-200 bg-white p-2 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by name or breed"
                  aria-label="Search pets"
                  className="h-11 w-full rounded-lg border-0 bg-transparent pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400"
                />
              </div>
              <Select
                aria-label="Species"
                value={species}
                onChange={(event) => setSpecies(event.target.value)}
                options={SPECIES}
                placeholder="All species"
                selectClassName="h-11 sm:w-40"
              />
              <Button type="submit" size="lg" className="h-11">
                Search
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button to={`${ROUTES.pets}?type=adoption`} variant="outline">
                Adopt for free
              </Button>
              <Button to={`${ROUTES.pets}?type=sale`} variant="outline">
                Buy a pet
              </Button>
              <Button to={ROUTES.reportStray} variant="dangerOutline">
                Report a stray
              </Button>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4">
            {stats.map(({ label, value, icon: Icon, tone }) => (
              <div key={label} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <dt className="order-2 mt-0.5 text-sm text-slate-500">{label}</dt>
                <dd className="order-1 mt-4 text-3xl font-bold text-slate-900">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* What you can do */}
      <section className="container-page py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Everything pets need, in one place</h2>
          <p className="mt-3 text-slate-600">
            Stop searching across scattered social media groups. Compare, contact and follow up here.
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {featureCards.map(({ icon: Icon, tone, title, text, to, action }) => (
            <div key={title} className="flex flex-col rounded-xl border border-slate-200 bg-white p-6">
              <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${tone}`}>
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 flex-1 text-sm text-slate-600">{text}</p>
              <Link to={to} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary-700 hover:underline">
                {action}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Latest pets */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="container-page">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">Latest pets</h2>
              <p className="mt-2 text-slate-600">Freshly approved listings from shelters and sellers.</p>
            </div>
            <SegmentedControl
              ariaLabel="Listing type"
              value={tab}
              onChange={setTab}
              options={[
                { value: 'all', label: 'All' },
                { value: LISTING_TYPES.ADOPTION, label: 'Adoption' },
                { value: LISTING_TYPES.SALE, label: 'For sale' },
              ]}
            />
          </div>

          {petsLoading && publicPets.length === 0 ? (
            <div className="mt-8">
              <CardSkeletonGrid count={4} cols="sm:grid-cols-2 lg:grid-cols-4" />
            </div>
          ) : latestPets.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {latestPets.map((pet) => (
                <PetCard key={pet.id} pet={pet} />
              ))}
            </div>
          ) : (
            <EmptyState title="No pets here yet" description="Check back soon or browse all listings." className="mt-8" />
          )}

          <div className="mt-8 text-center">
            <Button to={ROUTES.pets} variant="outline" size="lg">
              Browse all pets
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>

      {/* Rescue alerts */}
      <section className="container-page py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-red-700">Street animal rescue</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Get alerted when an animal needs help within {RESCUE_ALERT_RADIUS_KM} km
            </h2>
            <p className="mt-3 text-slate-600">
              Neighbours are the fastest responders. Save your location and we will tell you when someone nearby
              reports an injured or abandoned animal.
            </p>
            <ol className="mt-6 space-y-4">
              {alertSteps.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-600 text-sm font-semibold text-white">
                    {index + 1}
                  </span>
                  <p className="pt-0.5 text-slate-700">{step}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to={ROUTES.reportStray}>Report a stray</Button>
              <Button to={user ? ROUTES.account.profile : ROUTES.register} variant="outline">
                {location ? 'Manage my alerts' : 'Set up alerts'}
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Open reports</h3>
              <Link to={ROUTES.rescue} className="text-sm font-semibold text-primary-700 hover:underline">
                View rescue board
              </Link>
            </div>
            {reportsLoading && reports.length === 0 ? (
              <ListSkeleton count={3} />
            ) : openReports.length > 0 ? (
              openReports.map((report) => (
                <ReportCard
                  key={report.id}
                  report={report}
                  distanceKm={location ? distanceKm(location, report.coords) : null}
                />
              ))
            ) : (
              <EmptyState title="No open reports" description="All reported animals have been rescued." />
            )}
          </div>
        </div>
      </section>

      {/* Seller call to action */}
      <section className="container-page pb-16">
        <div className="flex flex-col items-start gap-6 rounded-2xl bg-primary-800 p-8 text-white sm:p-12 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-4">
            <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-700 sm:flex">
              <Store className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Run a shelter or sell pets?</h2>
              <p className="mt-2 max-w-xl text-primary-100">
                Create free listings with medical records, reach adopters across the country and manage requests
                from one dashboard.
              </p>
            </div>
          </div>
          <Button to={`${ROUTES.register}?role=seller`} variant="light" size="lg">
            List your pets
          </Button>
        </div>
      </section>
    </>
  );
}
