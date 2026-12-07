import {
  Bell,
  CirclePlus,
  CircleUser,
  ClipboardList,
  Flag,
  Heart,
  Inbox,
  LayoutDashboard,
  List,
  MessageSquare,
  ShieldCheck,
  Siren,
  Users,
} from 'lucide-react';
import { ROUTES } from './routes.js';

// Links shown in the public navbar and footer.
export const publicNav = [
  { label: 'Home', to: ROUTES.home, end: true },
  { label: 'Browse pets', to: ROUTES.pets },
  { label: 'Rescue board', to: ROUTES.rescue },
  { label: 'Report a stray', to: ROUTES.reportStray },
];

const alertsLink = { label: 'Notifications', to: ROUTES.account.notifications, icon: Bell, badge: 'alerts' };
const messagesLink = { label: 'Messages', to: ROUTES.messages, icon: MessageSquare, badge: 'messages' };
const reportsLink = { label: 'My stray reports', to: ROUTES.account.reports, icon: Siren };
const profileLink = { label: 'Profile & location', to: ROUTES.account.profile, icon: CircleUser };

// Sidebar navigation per role. `badge: 'alerts'` shows the unread alert count.
export const dashboardNav = {
  buyer: [
    { label: 'Overview', to: ROUTES.buyer.root, icon: LayoutDashboard, end: true },
    { label: 'Saved pets', to: ROUTES.buyer.favorites, icon: Heart },
    { label: 'My requests', to: ROUTES.buyer.requests, icon: ClipboardList },
    messagesLink,
    reportsLink,
    alertsLink,
    profileLink,
  ],
  seller: [
    { label: 'Overview', to: ROUTES.seller.root, icon: LayoutDashboard, end: true },
    { label: 'My listings', to: ROUTES.seller.listings, icon: List, end: true },
    { label: 'Add listing', to: ROUTES.seller.newListing, icon: CirclePlus },
    { label: 'Requests', to: ROUTES.seller.requests, icon: Inbox },
    messagesLink,
    reportsLink,
    alertsLink,
    profileLink,
  ],
  admin: [
    { label: 'Overview', to: ROUTES.admin.root, icon: LayoutDashboard, end: true },
    { label: 'Listings', to: ROUTES.admin.listings, icon: ShieldCheck },
    { label: 'Users', to: ROUTES.admin.users, icon: Users },
    { label: 'Rescue reports', to: ROUTES.admin.rescue, icon: Siren },
    { label: 'User reports', to: ROUTES.admin.userReports, icon: Flag },
    alertsLink,
    profileLink,
  ],
};
