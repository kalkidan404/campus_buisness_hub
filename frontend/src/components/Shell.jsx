import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { displayCategoryName } from '../utils/format';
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
      <i className="bi bi-bell" style={{ fontSize: 18 }} aria-hidden="true" />
      {unread > 0 && (
        <span
          className="position-absolute top-0 end-0 translate-middle-y badge rounded-pill"
          style={{
            backgroundColor: 'var(--action)',
            color: 'var(--on-action)',
            fontSize: '0.65rem',
          }}
        >
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </Link>
  );
}

function CampusHubWordmark() {
  return (
    <svg
      viewBox="0 0 330 70"
      className="cbh-wordmark-svg"
      role="img"
      aria-label="Campus Hub"
    >
      <text
        x="165"
        y="48"
        textAnchor="middle"
        fill="currentColor"
        style={{
          fontFamily: 'var(--font-wordmark)',
          fontStyle: 'italic',
          fontWeight: 600,
          fontSize: '53px',
          letterSpacing: '-3px',
          fontVariationSettings: '"SOFT" 100, "WONK" 1',
        }}
      >
        Campus Hub
      </text>
      <path
        d="M 100 57 Q 165 63 230 57"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

const DEFAULT_CATEGORIES = [
  { id: 1, name: 'Food and beverages' },
  { id: 2, name: 'Clothing and fashion' },
  { id: 3, name: 'Beauty services' },
  { id: 4, name: 'Tutoring and academic support' },
  { id: 5, name: 'Digital services' },
  { id: 6, name: 'Other' },
];

export function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [hoveredCat, setHoveredCat] = useState(null);
  const accountRef = useRef(null);

  useEffect(() => {
    api
      .get('/categories', { suppressAuthRedirect: true })
      .then((cats) => {
        if (Array.isArray(cats) && cats.length > 0) setCategories(cats);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setAccountOpen(false);
    setHoveredCat(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    setAccountOpen(false);
    navigate('/');
  };

  const submitSearch = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    setSearchOpen(false);
    navigate(trimmed ? `/businesses?q=${encodeURIComponent(trimmed)}` : '/businesses');
  };

  const activeCategoryId = new URLSearchParams(location.search).get('category_id') || '';
  const isDirectoryActive = location.pathname === '/' || location.pathname.startsWith('/businesses');
  const isBusinessPortalActive = location.pathname.startsWith('/owner') || location.pathname.startsWith('/admin');

  return (
    <header className="cbh-header" onMouseLeave={() => setHoveredCat(null)}>
      {/* Tier 1: Top Utility Bar */}
      <div className="cbh-utility-bar">
        <div className="cbh-container cbh-utility-inner">
          <div className="d-flex align-items-center gap-3">
            <Link to="/" className={`cbh-utility-tab ${isDirectoryActive ? 'active' : ''}`}>
              Directory
            </Link>
            <span className="cbh-utility-divider" aria-hidden="true" />
            <Link
              to={user?.role === 'owner' ? '/owner' : user?.role === 'admin' ? '/admin' : '/register?role=owner'}
              className={`cbh-utility-tab ${isBusinessPortalActive ? 'active' : ''}`}
            >
              {user?.role === 'admin' ? 'Admin hub' : 'For businesses'}
            </Link>
          </div>

          <div className="d-flex align-items-center gap-1">
            <IconButton label="Search Campus Hub" className="d-lg-none" onClick={() => setSearchOpen(true)}>
              <i className="bi bi-search" style={{ fontSize: 17 }} aria-hidden="true" />
            </IconButton>
            <NotificationBell />
            <ThemeToggle />

            {(!user || user.role === 'student') && (
              <Link
                to={user ? '/my/bookings' : '/login?next=/my/bookings'}
                className="cbh-utility-tab gap-2 ms-1"
                aria-label="My Bookings"
              >
                <i className="bi bi-calendar" style={{ fontSize: 16 }} aria-hidden="true" />
                <span className="d-none d-lg-inline">My Bookings</span>
              </Link>
            )}
            {user?.role === 'owner' && (
              <Link to="/owner" className="cbh-utility-tab gap-2 ms-1">
                <i className="bi bi-shop" style={{ fontSize: 16 }} aria-hidden="true" />
                <span className="d-none d-lg-inline">Owner hub</span>
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" className="cbh-utility-tab gap-2 ms-1">
                <i className="bi bi-shield-check" style={{ fontSize: 16 }} aria-hidden="true" />
                <span className="d-none d-lg-inline">Admin</span>
              </Link>
            )}

            <div className="cbh-dropdown-wrap" ref={accountRef}>
              <IconButton
                label="Account menu"
                aria-expanded={accountOpen}
                onClick={() => setAccountOpen((prev) => !prev)}
              >
                <i className="bi bi-person" style={{ fontSize: 19 }} aria-hidden="true" />
              </IconButton>

              {accountOpen && (
                <div className="cbh-dropdown-menu" role="menu" aria-label="Account navigation">
                  {user ? (
                    <>
                      <div className="px-3 py-2 border-bottom mb-1" style={{ borderColor: 'var(--line)' }}>
                        <div className="fw-bold small">{user.full_name}</div>
                        <div className="cbh-muted text-capitalize" style={{ fontSize: '0.75rem' }}>
                          {user.role}
                        </div>
                      </div>
                      <Link to="/account" className="cbh-dropdown-item" role="menuitem">
                        <i className="bi bi-person-gear" aria-hidden="true" />
                        <span>Account settings</span>
                      </Link>
                      {user.role === 'student' && (
                        <Link to="/my/bookings" className="cbh-dropdown-item" role="menuitem">
                          <i className="bi bi-calendar-check" aria-hidden="true" />
                          <span>My bookings</span>
                        </Link>
                      )}
                      {user.role === 'owner' && (
                        <Link to="/owner" className="cbh-dropdown-item" role="menuitem">
                          <i className="bi bi-shop" aria-hidden="true" />
                          <span>Owner dashboard</span>
                        </Link>
                      )}
                      {user.role === 'admin' && (
                        <Link to="/admin" className="cbh-dropdown-item" role="menuitem">
                          <i className="bi bi-shield-check" aria-hidden="true" />
                          <span>Admin dashboard</span>
                        </Link>
                      )}
                      {user.role !== 'admin' && (
                        <Link to="/notifications" className="cbh-dropdown-item" role="menuitem">
                          <i className="bi bi-bell" aria-hidden="true" />
                          <span>Notifications</span>
                        </Link>
                      )}
                      <button type="button" className="cbh-dropdown-item" role="menuitem" onClick={handleLogout}>
                        <i className="bi bi-box-arrow-right" aria-hidden="true" />
                        <span>Log out</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <Link to="/login" className="cbh-dropdown-item" role="menuitem">
                        <i className="bi bi-box-arrow-in-right" aria-hidden="true" />
                        <span>Log in</span>
                      </Link>
                      <Link to="/register" className="cbh-dropdown-item" role="menuitem">
                        <i className="bi bi-person-plus" aria-hidden="true" />
                        <span>Register</span>
                      </Link>
                      <Link to="/register?role=owner" className="cbh-dropdown-item" role="menuitem">
                        <i className="bi bi-shop" aria-hidden="true" />
                        <span>Register a business</span>
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tier 2: Masthead Row */}
      <div className="cbh-container">
        <div className="cbh-masthead-row">
          <div className="d-flex align-items-center">
            <IconButton label="Open navigation menu" className="d-lg-none" onClick={() => setMobileOpen(true)}>
              <i className="bi bi-list" style={{ fontSize: 22 }} aria-hidden="true" />
            </IconButton>
            <div className="d-none d-lg-inline-flex cbh-locale-pill">
              <span className="cbh-locale-badge" aria-hidden="true">
                <i className="bi bi-geo-alt" />
              </span>
              <span>AAU 4 Kilo</span>
              <span className="cbh-muted">|</span>
              <span>ETB</span>
            </div>
          </div>

          <Link to="/" className="cbh-wordmark-svg-link" style={{ color: 'var(--ink)' }}>
            <CampusHubWordmark />
          </Link>

          <form className="cbh-header-search d-none d-lg-flex" onSubmit={submitSearch} role="search">
            <i className="bi bi-search cbh-muted" aria-hidden="true" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search businesses…"
              aria-label="Search businesses"
            />
          </form>
        </div>
      </div>

      {/* Tier 3: Desktop Category Navigation Bar */}
      <nav className="cbh-cat-bar d-none d-lg-block" aria-label="Category navigation">
        <div className="cbh-container">
          <div className="cbh-cat-list">
            <Link
              to="/businesses"
              className={`cbh-cat-tab ${(location.pathname === '/' || location.pathname === '/businesses') && !activeCategoryId ? 'active' : ''}`}
              onMouseEnter={() => setHoveredCat(null)}
            >
              ALL
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/businesses?category_id=${cat.id}`}
                className={`cbh-cat-tab ${activeCategoryId === String(cat.id) ? 'active' : ''}`}
                onMouseEnter={() => setHoveredCat(cat)}
              >
                {displayCategoryName(cat.name)}
              </Link>
            ))}
          </div>
        </div>

        {hoveredCat && (
          <div className="cbh-mega-menu">
            <div className="cbh-container">
              <div className="row align-items-center g-4">
                <div className="col-md-5">
                  <div className="cbh-eyebrow mb-2">Browse Campus Hub</div>
                  <h3 className="cbh-h2 mb-3">{displayCategoryName(hoveredCat.name)}</h3>
                  <Link
                    to={`/businesses?category_id=${hoveredCat.id}`}
                    className="cbh-btn cbh-btn-primary cbh-btn-sm"
                    onClick={() => setHoveredCat(null)}
                  >
                    <span>Explore category</span>
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                  </Link>
                </div>
                <div className="col-md-7">
                  <Link
                    to={`/businesses?category_id=${hoveredCat.id}`}
                    className="cbh-mega-featured"
                    onClick={() => setHoveredCat(null)}
                  >
                    <div>
                      <div className="small opacity-75">AAU 4 Kilo Directory</div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>
                        Discover {displayCategoryName(hoveredCat.name)}
                      </div>
                    </div>
                    <i className="bi bi-arrow-up-right" style={{ fontSize: 22 }} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Navigation Drawer */}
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
              <span className="cbh-wordmark" style={{ fontSize: '1.35rem' }}>
                Browse categories
              </span>
              <IconButton label="Close menu" onClick={() => setMobileOpen(false)}>
                <i className="bi bi-x-lg" aria-hidden="true" />
              </IconButton>
            </div>
            <nav className="d-flex flex-column gap-1">
              <NavLink to="/businesses" className="cbh-dropdown-item fw-bold" onClick={() => setMobileOpen(false)}>
                All businesses
              </NavLink>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/businesses?category_id=${cat.id}`}
                  className="cbh-dropdown-item"
                  onClick={() => setMobileOpen(false)}
                >
                  {displayCategoryName(cat.name)}
                </Link>
              ))}
              <hr className="my-2" style={{ borderColor: 'var(--line)' }} />
              {user ? (
                <>
                  {user.role === 'student' && (
                    <NavLink to="/my/bookings" className="cbh-dropdown-item" onClick={() => setMobileOpen(false)}>
                      My bookings
                    </NavLink>
                  )}
                  {user.role === 'owner' && (
                    <NavLink to="/owner" className="cbh-dropdown-item" onClick={() => setMobileOpen(false)}>
                      Owner hub
                    </NavLink>
                  )}
                  {user.role === 'admin' && (
                    <NavLink to="/admin" className="cbh-dropdown-item" onClick={() => setMobileOpen(false)}>
                      Admin dashboard
                    </NavLink>
                  )}
                  <NavLink to="/account" className="cbh-dropdown-item" onClick={() => setMobileOpen(false)}>
                    Account settings
                  </NavLink>
                  <Button variant="secondary" className="mt-2" onClick={handleLogout}>
                    Log out
                  </Button>
                </>
              ) : (
                <div className="d-flex gap-2 mt-2">
                  <Link
                    to="/login"
                    className="cbh-btn cbh-btn-secondary flex-grow-1"
                    onClick={() => setMobileOpen(false)}
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    className="cbh-btn cbh-btn-primary flex-grow-1"
                    onClick={() => setMobileOpen(false)}
                  >
                    Register
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </div>
      )}

      {/* Mobile Search Modal */}
      {searchOpen && (
        <div
          className="cbh-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Search Campus Hub"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="cbh-modal-dialog">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="cbh-h3 m-0">Search Campus Hub</h2>
              <IconButton label="Close search" onClick={() => setSearchOpen(false)}>
                <i className="bi bi-x-lg" aria-hidden="true" />
              </IconButton>
            </div>
            <form onSubmit={submitSearch}>
              <div className="cbh-search cbh-search-lg mb-3">
                <i className="bi bi-search cbh-search-icon" aria-hidden="true" />
                <input
                  type="search"
                  className="cbh-search-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search businesses, food, tutoring…"
                  autoFocus
                />
              </div>
              <Button type="submit" className="w-100">
                Search directory
              </Button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="cbh-footer">
      <div className="cbh-container d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 gap-md-3">
        <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-1 gap-sm-3">
          <span className="cbh-wordmark">Campus Hub</span>
          <span className="small opacity-75">AAU 4 Kilo · Student Business Directory</span>
        </div>
        <div className="d-flex flex-wrap gap-3 small">
          <Link to="/businesses">Directory</Link>
          <Link to="/register?role=owner">For businesses</Link>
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
      <div className="mb-3">
        <Link to="/" className="small fw-semibold text-decoration-none d-inline-flex align-items-center gap-1">
          <i className="bi bi-chevron-left" aria-hidden="true" />
          <span>Back to directory</span>
        </Link>
      </div>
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
                    className="cbh-dropdown-item"
                    onClick={() => setMoreOpen(false)}
                  >
                    <i className={`bi ${item.icon}`} aria-hidden="true" />
                    <span>{item.label}</span>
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
