import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Button, IconButton, ThemeToggle } from './Primitives';

export function NotificationBell() {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user || user.role === 'admin') return;
    let active = true;

    const load = async () => {
      if (document.visibilityState === 'hidden') return;
      try {
        const res = await api.get('/notifications?unread_only=true&page=1&per_page=1', {
          suppressAuthRedirect: true,
        });
        if (active && res) setUnread(res.unread_count || 0);
      } catch {
        // ignore transient poll errors
      }
    };

    load();
    const onUpdate = () => load();
    window.addEventListener('cbh:notifications-updated', onUpdate);
    const timer = setInterval(load, 60000);
    return () => {
      active = false;
      window.removeEventListener('cbh:notifications-updated', onUpdate);
      clearInterval(timer);
    };
  }, [user]);

  if (!user || user.role === 'admin') return null;

  return (
    <Link to="/notifications" className="cbh-icon-btn" aria-label={`Notifications (${unread} unread)`}>
      <i className="bi bi-bell" style={{ fontSize: 20 }} aria-hidden="true" />
      {unread > 0 && (
        <span
          className="position-absolute top-0 end-0 translate-middle-y badge rounded-pill"
          style={{
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-on-primary)',
            fontSize: '0.65rem',
          }}
        >
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </Link>
  );
}

export function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="cbh-header">
      <div className="cbh-container d-flex align-items-center justify-content-between gap-3">
        <div className="d-flex align-items-center gap-3">
          <Link to="/" className="cbh-wordmark">
            Campus Business Hub
          </Link>
          <nav className="d-none d-lg-flex align-items-center gap-1" aria-label="Main navigation">
            <NavLink to="/businesses" className="cbh-nav-link">
              Marketplace
            </NavLink>
            {user?.role === 'student' && (
              <NavLink to="/my/bookings" className="cbh-nav-link">
                My bookings
              </NavLink>
            )}
            {user?.role === 'owner' && (
              <NavLink to="/owner" className="cbh-nav-link">
                Owner hub
              </NavLink>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin" className="cbh-nav-link">
                Admin
              </NavLink>
            )}
          </nav>
        </div>

        <div className="d-flex align-items-center gap-1">
          <Link to="/businesses" className="cbh-icon-btn d-lg-none" aria-label="Search marketplace">
            <i className="bi bi-search" style={{ fontSize: 18 }} aria-hidden="true" />
          </Link>
          <ThemeToggle />
          <NotificationBell />

          {user ? (
            <div className="d-none d-lg-flex align-items-center gap-1 ms-1">
              <NavLink to="/account" className="cbh-nav-link">
                {user.full_name.split(' ')[0]}
              </NavLink>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Log out
              </Button>
            </div>
          ) : (
            <div className="d-none d-lg-flex align-items-center gap-2 ms-1">
              <Link to="/login" className="cbh-btn cbh-btn-ghost cbh-btn-sm">
                Log in
              </Link>
              <Link to="/register" className="cbh-btn cbh-btn-primary cbh-btn-sm">
                Register
              </Link>
            </div>
          )}

          <IconButton
            label="Open navigation menu"
            className="d-lg-none"
            onClick={() => setMobileOpen(true)}
          >
            <i className="bi bi-list" style={{ fontSize: 22 }} aria-hidden="true" />
          </IconButton>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="cbh-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <div className="cbh-modal-dialog">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="cbh-wordmark">Menu</span>
              <IconButton label="Close menu" onClick={() => setMobileOpen(false)}>
                <i className="bi bi-x-lg" aria-hidden="true" />
              </IconButton>
            </div>
            <nav className="d-flex flex-column gap-2">
              <NavLink to="/businesses" className="cbh-nav-link" onClick={() => setMobileOpen(false)}>
                Marketplace
              </NavLink>
              {user?.role === 'student' && (
                <NavLink to="/my/bookings" className="cbh-nav-link" onClick={() => setMobileOpen(false)}>
                  My bookings
                </NavLink>
              )}
              {user?.role === 'owner' && (
                <NavLink to="/owner" className="cbh-nav-link" onClick={() => setMobileOpen(false)}>
                  Owner hub
                </NavLink>
              )}
              {user?.role === 'admin' && (
                <NavLink to="/admin" className="cbh-nav-link" onClick={() => setMobileOpen(false)}>
                  Admin
                </NavLink>
              )}
              {user ? (
                <>
                  <NavLink to="/account" className="cbh-nav-link" onClick={() => setMobileOpen(false)}>
                    Account settings
                  </NavLink>
                  <Button variant="secondary" onClick={handleLogout}>
                    Log out
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="cbh-btn cbh-btn-secondary w-100"
                    onClick={() => setMobileOpen(false)}
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    className="cbh-btn cbh-btn-primary w-100"
                    onClick={() => setMobileOpen(false)}
                  >
                    Register
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="cbh-footer">
      <div className="cbh-container d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div>
          <div className="cbh-wordmark">Campus Business Hub</div>
          <div className="small cbh-muted">AAU 4 Kilo student businesses</div>
        </div>
        <div className="d-flex flex-wrap gap-3 small">
          <Link to="/businesses">Marketplace</Link>
          <Link to="/register">Register your business</Link>
          <Link to="/login">Log in</Link>
        </div>
      </div>
    </footer>
  );
}

export function WorkspaceLayout({ items, moreItems = [], children }) {
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <div className="cbh-container py-4">
      <div className="cbh-workspace">
        <aside className="cbh-rail" aria-label="Section navigation">
          {[...items, ...moreItems].map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="cbh-rail-link">
              <i className={`bi ${item.icon}`} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </aside>

        <div className="cbh-workspace-content">{children}</div>

        <nav className="cbh-bottom-tabs" aria-label="Mobile section navigation">
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="cbh-bottom-tab">
              <i className={`bi ${item.icon}`} style={{ fontSize: 18 }} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
          {moreItems.length > 0 && (
            <button type="button" className="cbh-bottom-tab" onClick={() => setMoreOpen(true)}>
              <i className="bi bi-three-dots" style={{ fontSize: 18 }} aria-hidden="true" />
              <span>More</span>
            </button>
          )}
        </nav>

        {moreOpen && (
          <div
            className="cbh-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="More sections"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMoreOpen(false);
            }}
          >
            <div className="cbh-modal-dialog">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="cbh-h3 m-0">More</h2>
                <IconButton label="Close" onClick={() => setMoreOpen(false)}>
                  <i className="bi bi-x-lg" aria-hidden="true" />
                </IconButton>
              </div>
              <div className="d-flex flex-column gap-2">
                {moreItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className="cbh-nav-link"
                    onClick={() => setMoreOpen(false)}
                  >
                    <i className={`bi ${item.icon} me-2`} aria-hidden="true" />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
