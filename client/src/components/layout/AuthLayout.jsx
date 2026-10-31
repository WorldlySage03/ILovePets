import { Outlet } from 'react-router-dom';
import { BellRing, Heart, ShieldCheck } from 'lucide-react';
import Logo from '@/components/common/Logo';

const benefits = [
  { icon: Heart, title: 'Adopt or buy with confidence', text: 'Every listing is reviewed by an admin before it goes live.' },
  { icon: BellRing, title: 'Rescue alerts near you', text: 'Get notified when an animal needs help within 3 km of your saved location.' },
  { icon: ShieldCheck, title: 'Save pets for later', text: 'Bookmark favourites and track your requests in one place.' },
];

// Split screen: brand panel on large screens, form on the right.
export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-primary-800 p-12 text-primary-50 lg:flex">
        <Logo tone="light" />

        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Every pet deserves a loving home.
          </h2>
          <ul className="mt-8 space-y-6">
            {benefits.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-700 text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-white">{title}</p>
                  <p className="mt-0.5 text-sm text-primary-100">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-primary-200">Adopt. Buy. Rescue. Across Bangladesh.</p>
      </aside>

      <main className="flex items-center justify-center bg-white px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
