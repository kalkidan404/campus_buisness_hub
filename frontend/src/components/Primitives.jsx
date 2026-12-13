import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { formatPrice } from '../utils/format';

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  const sizeClass = size === 'lg' ? 'cbh-btn-lg' : size === 'sm' ? 'cbh-btn-sm' : '';
  return (
    <button
      className={`cbh-btn cbh-btn-${variant} ${sizeClass} ${className}`.trim()}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}

export function IconButton({ label, className = '', children, ...props }) {
  return (
    <button type="button" className={`cbh-icon-btn ${className}`.trim()} aria-label={label} {...props}>
      {children}
    </button>
  );
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  return (
    <IconButton
      label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggleTheme}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <i className={`bi ${isDark ? 'bi-sun' : 'bi-moon'}`} style={{ fontSize: 20 }} aria-hidden="true" />
    </IconButton>
  );
}

export function Price({ price, priceNote, large = false }) {
  const formatted = formatPrice(price);
  if (!formatted) {
    return (
      <div>
        <span className="cbh-muted small">Contact for price</span>
        {priceNote && <div className="cbh-muted small">{priceNote}</div>}
      </div>
    );
  }
  return (
    <div>
      <span
        className={`cbh-tabular ${large ? 'cbh-display' : 'fw-bold'}`}
        style={{ fontSize: large ? 'var(--fs-xl)' : 'var(--fs-lg)' }}
      >
        {formatted}
      </span>
      {priceNote && <div className="cbh-muted small">{priceNote}</div>}
    </div>
  );
}

const BADGE_MAP = {
  pending: { cls: 'cbh-badge-pending', icon: 'bi-clock', label: 'Pending' },
  open: { cls: 'cbh-badge-pending', icon: 'bi-clock', label: 'Open' },
  approved: { cls: 'cbh-badge-success', icon: 'bi-check-circle', label: 'Approved' },
  accepted: { cls: 'cbh-badge-success', icon: 'bi-check-circle', label: 'Accepted' },
  visible: { cls: 'cbh-badge-success', icon: 'bi-eye', label: 'Visible' },
  available: { cls: 'cbh-badge-success', icon: 'bi-check-circle', label: 'Available' },
  upheld: { cls: 'cbh-badge-danger', icon: 'bi-shield-exclamation', label: 'Upheld' },
  rejected: { cls: 'cbh-badge-danger', icon: 'bi-x-circle', label: 'Rejected' },
  declined: { cls: 'cbh-badge-danger', icon: 'bi-x-circle', label: 'Declined' },
  suspended: { cls: 'cbh-badge-neutral', icon: 'bi-pause-circle', label: 'Suspended' },
  hidden: { cls: 'cbh-badge-neutral', icon: 'bi-eye-slash', label: 'Hidden' },
  cancelled: { cls: 'cbh-badge-neutral', icon: 'bi-slash-circle', label: 'Cancelled' },
  dismissed: { cls: 'cbh-badge-neutral', icon: 'bi-dash-circle', label: 'Dismissed' },
  unavailable: { cls: 'cbh-badge-neutral', icon: 'bi-dash-circle', label: 'Unavailable' },
};

export function StatusBadge({ status }) {
  const cfg = BADGE_MAP[status] || { cls: 'cbh-badge-neutral', icon: 'bi-dot', label: status };
  return (
    <span className={`cbh-badge ${cfg.cls}`}>
      <i className={`bi ${cfg.icon}`} aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}

export function ImageWithFallback({
  src,
  urls,
  alt,
  ratio = 'var(--ratio-card)',
  icon = 'bi-shop',
  eager = false,
  className = '',
}) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = src || urls?.card || urls?.full || urls?.thumb;
  const srcSet = urls
    ? `${urls.thumb} 320w, ${urls.card} 640w, ${urls.full} 1600w`
    : undefined;

  return (
    <div
      className={`cbh-card-img-wrap ${className}`.trim()}
      style={{ aspectRatio: ratio, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      {resolvedSrc && !failed ? (
        <img
          src={resolvedSrc}
          srcSet={srcSet}
          sizes="(max-width: 576px) 100vw, (max-width: 992px) 50vw, 33vw"
          alt={alt || ''}
          loading={eager ? 'eager' : 'lazy'}
          onError={() => setFailed(true)}
        />
      ) : (
        <i className={`bi ${icon} cbh-muted`} style={{ fontSize: 32 }} aria-hidden="true" />
      )}
    </div>
  );
}

export function StatTile({ label, value, subtitle, to, emphasized = false }) {
  const inner = (
    <>
      <span className="cbh-eyebrow">{label}</span>
      <span className="cbh-display cbh-tabular" style={{ fontSize: 'var(--fs-3xl)', lineHeight: 1.15 }}>
        {value}
      </span>
      {subtitle && <span className="cbh-muted small">{subtitle}</span>}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={`cbh-stat-tile ${emphasized ? 'cbh-stat-tile-emphasized' : ''}`}>
        <div className="d-flex justify-content-between align-items-start">
          <div className="d-flex flex-column gap-1">{inner}</div>
          <i className="bi bi-arrow-right cbh-muted" aria-hidden="true" />
        </div>
      </Link>
    );
  }
  return <div className={`cbh-stat-tile ${emphasized ? 'cbh-stat-tile-emphasized' : ''}`}>{inner}</div>;
}
