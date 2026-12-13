import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { EmptyState } from './States';

export function getRoleHome(role) {
  if (role === 'owner') return '/owner';
  if (role === 'admin') return '/admin';
  return '/businesses';
}

export function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="cbh-container py-5">
        <div className="cbh-skeleton" style={{ height: 180 }} />
      </div>
    );
  }

  if (!user) {
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <NotFoundPage forbidden />;
  }

  return children;
}

export function GuestOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) {
    return <Navigate to={getRoleHome(user.role)} replace />;
  }
  return children;
}

export function NotFoundPage({ forbidden = false }) {
  const { user } = useAuth();
  const home = user ? getRoleHome(user.role) : '/businesses';
  return (
    <div className="cbh-container-narrow py-5">
      <h1 className="cbh-h1 mb-3">{forbidden ? 'Not available' : 'Page not found'}</h1>
      <EmptyState
        icon="bi-compass"
        title={forbidden ? 'This page is not available for your account.' : 'We could not find that page.'}
        message="Head back to the marketplace to explore student-owned businesses around AAU 4 Kilo."
        action={
          <Link to={home} className="cbh-btn cbh-btn-primary">
            {user ? 'Go to your home' : 'Browse marketplace'}
          </Link>
        }
      />
    </div>
  );
}
