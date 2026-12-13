import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { GuestOnlyRoute, NotFoundPage, ProtectedRoute } from './components/RouteGuard';
import { AccountPage, LoginPage, RegisterPage } from './pages/AuthPages';
import { BusinessProfilePage } from './pages/BusinessProfilePage';
import { LandingPage } from './pages/LandingPage';
import { ListingDetailPage } from './pages/ListingDetailPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { OwnerAnnouncementsPage, OwnerDashboardPage } from './pages/OwnerDashboardPage';
import { OwnerBusinessPage } from './pages/OwnerBusinessPage';
import { OwnerBookingsPage, OwnerListingFormPage, OwnerListingsPage } from './pages/OwnerListingsPage';
import { AdminBusinessDetailPage, AdminBusinessesPage, AdminDashboardPage } from './pages/AdminDashboardPage';
import {
  AdminActivityPage,
  AdminCategoriesPage,
  AdminReviewsPage,
  AdminUsersPage,
} from './pages/AdminManagePage';
import { StudentBookingsPage } from './pages/StudentBookingsPage';

export function AppRoutes() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    const h1 = document.querySelector('main h1');
    if (h1) {
      h1.setAttribute('tabindex', '-1');
      h1.focus({ preventScroll: true });
    }
  }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/businesses" element={<MarketplacePage />} />
      <Route path="/businesses/:id" element={<BusinessProfilePage />} />
      <Route path="/listings/:id" element={<ListingDetailPage />} />

      <Route
        path="/login"
        element={
          <GuestOnlyRoute>
            <LoginPage />
          </GuestOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestOnlyRoute>
            <RegisterPage />
          </GuestOnlyRoute>
        }
      />

      <Route
        path="/account"
        element={
          <ProtectedRoute>
            <AccountPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/my/bookings"
        element={
          <ProtectedRoute roles={['student']}>
            <StudentBookingsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/owner"
        element={
          <ProtectedRoute roles={['owner']}>
            <OwnerDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/owner/business"
        element={
          <ProtectedRoute roles={['owner']}>
            <OwnerBusinessPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/owner/listings"
        element={
          <ProtectedRoute roles={['owner']}>
            <OwnerListingsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/owner/listings/new"
        element={
          <ProtectedRoute roles={['owner']}>
            <OwnerListingFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/owner/listings/:id"
        element={
          <ProtectedRoute roles={['owner']}>
            <OwnerListingFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/owner/bookings"
        element={
          <ProtectedRoute roles={['owner']}>
            <OwnerBookingsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/owner/announcements"
        element={
          <ProtectedRoute roles={['owner']}>
            <OwnerAnnouncementsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/businesses"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminBusinessesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/businesses/:id"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminBusinessDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminUsersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/categories"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminCategoriesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reviews"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminReviewsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/activity"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminActivityPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
