import { Link } from 'react-router-dom';
import Logo from '@/components/common/Logo';
import { ROUTES } from '@/config/routes';

const columns = [
  {
    title: 'Explore',
    links: [
      { label: 'Browse all pets', to: ROUTES.pets },
      { label: 'Adopt a pet', to: `${ROUTES.pets}?type=adoption` },
      { label: 'Pets for sale', to: `${ROUTES.pets}?type=sale` },
    ],
  },
  {
    title: 'Rescue',
    links: [
      { label: 'Report a stray', to: ROUTES.reportStray },
      { label: 'Rescue board', to: ROUTES.rescue },
      { label: 'Rescue alerts', to: ROUTES.account.notifications },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Log in', to: ROUTES.login },
      { label: 'Create an account', to: ROUTES.register },
      { label: 'List your pets', to: `${ROUTES.register}?role=seller` },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-slate-600">
            One trusted place in Bangladesh to adopt, buy or sell a pet, and to report street animals that need
            help.
          </p>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <h2 className="text-sm font-semibold text-slate-900">{column.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm text-slate-600 hover:text-primary-700">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-200">
        <div className="container-page flex flex-col gap-2 py-5 text-sm text-slate-500 sm:flex-row sm:justify-between">
          <p>&copy; {new Date().getFullYear()} ILovePets. All rights reserved.</p>
          <p>A course project at International Islamic University Chittagong.</p>
        </div>
      </div>
    </footer>
  );
}
