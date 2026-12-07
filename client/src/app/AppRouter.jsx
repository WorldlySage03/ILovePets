import { Route, Routes } from 'react-router-dom';
import ProtectedRoute, { GuestOnly } from '@/components/common/ProtectedRoute';
import ScrollToTop from '@/components/common/ScrollToTop';
import AuthLayout from '@/components/layout/AuthLayout';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PublicLayout from '@/components/layout/PublicLayout';
import { ROLES } from '@/config/constants';

import BrowsePetsPage from '@/pages/public/BrowsePetsPage';
import HomePage from '@/pages/public/HomePage';
import NotFoundPage from '@/pages/public/NotFoundPage';
import PetDetailsPage from '@/pages/public/PetDetailsPage';
import RescueBoardPage from '@/pages/public/RescueBoardPage';
import RescueDetailsPage from '@/pages/public/RescueDetailsPage';
import ReportStrayPage from '@/pages/public/ReportStrayPage';

import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import AdminAuthPage from '@/pages/auth/AdminAuthPage';

import MyReportsPage from '@/pages/account/MyReportsPage';
import NotificationsPage from '@/pages/account/NotificationsPage';
import ProfilePage from '@/pages/account/ProfilePage';
import MessagesPage from '@/pages/account/MessagesPage';

import BuyerOverviewPage from '@/pages/buyer/BuyerOverviewPage';
import FavoritesPage from '@/pages/buyer/FavoritesPage';
import MyRequestsPage from '@/pages/buyer/MyRequestsPage';

import ListingFormPage from '@/pages/seller/ListingFormPage';
import SellerListingsPage from '@/pages/seller/SellerListingsPage';
import SellerOverviewPage from '@/pages/seller/SellerOverviewPage';
import SellerRequestsPage from '@/pages/seller/SellerRequestsPage';

import AdminListingsPage from '@/pages/admin/AdminListingsPage';
import AdminOverviewPage from '@/pages/admin/AdminOverviewPage';
import AdminRescuePage from '@/pages/admin/AdminRescuePage';
import AdminUsersPage from '@/pages/admin/AdminUsersPage';
import AdminUserReportsPage from '@/pages/admin/AdminUserReportsPage';

// Route table. See docs/FRONTEND_PLAN.md, section 3.
export default function AppRouter() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public pages */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/pets" element={<BrowsePetsPage />} />
          <Route path="/pets/:id" element={<PetDetailsPage />} />
          <Route path="/rescue" element={<RescueBoardPage />} />
          <Route path="/rescue/:id" element={<RescueDetailsPage />} />
          <Route path="/report-stray" element={<ReportStrayPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Login and registration (guests only) */}
        <Route element={<GuestOnly />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/register/admin" element={<AdminAuthPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>
        </Route>

        {/* Dashboards (logged-in users, role guarded) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/account/profile" element={<ProfilePage />} />
            <Route path="/account/notifications" element={<NotificationsPage />} />
            <Route path="/account/reports" element={<MyReportsPage />} />

            <Route element={<ProtectedRoute roles={[ROLES.BUYER, ROLES.SELLER]} />}>
              <Route path="/messages" element={<MessagesPage />} />
              <Route path="/messages/:id" element={<MessagesPage />} />
            </Route>

            <Route element={<ProtectedRoute roles={[ROLES.BUYER]} />}>
              <Route path="/buyer" element={<BuyerOverviewPage />} />
              <Route path="/buyer/favorites" element={<FavoritesPage />} />
              <Route path="/buyer/requests" element={<MyRequestsPage />} />
            </Route>

            <Route element={<ProtectedRoute roles={[ROLES.SELLER]} />}>
              <Route path="/seller" element={<SellerOverviewPage />} />
              <Route path="/seller/listings" element={<SellerListingsPage />} />
              <Route path="/seller/listings/new" element={<ListingFormPage />} />
              <Route path="/seller/listings/:id/edit" element={<ListingFormPage />} />
              <Route path="/seller/requests" element={<SellerRequestsPage />} />
            </Route>

            <Route element={<ProtectedRoute roles={[ROLES.ADMIN]} />}>
              <Route path="/admin" element={<AdminOverviewPage />} />
              <Route path="/admin/listings" element={<AdminListingsPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/rescue" element={<AdminRescuePage />} />
              <Route path="/admin/user-reports" element={<AdminUserReportsPage />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </>
  );
}
