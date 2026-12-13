import { Link } from 'react-router-dom';
import { ImageWithFallback, Price, StatusBadge } from './Primitives';

export function BusinessCard({ business }) {
  return (
    <article className="cbh-card h-100 d-flex flex-column">
      <div className="position-relative">
        <ImageWithFallback
          src={business.cover_url}
          alt={business.name}
          ratio="var(--ratio-card)"
          icon="bi-shop"
        />
        {business.logo_url && (
          <div className="cbh-logo-badge">
            <img src={business.logo_url} alt="" loading="lazy" />
          </div>
        )}
      </div>
      <div className="p-3 d-flex flex-column flex-grow-1 gap-2">
        <div className="cbh-eyebrow">{business.category?.name || 'Business'}</div>
        <h3 className="cbh-h3 m-0 cbh-clamp-2">
          <Link to={`/businesses/${business.id}`} className="cbh-card-link">
            {business.name}
          </Link>
        </h3>
        <p className="cbh-muted small m-0 cbh-clamp-1">{business.short_description}</p>
        <div className="mt-auto pt-2 d-flex justify-content-between align-items-center gap-2 small">
          <span className="fw-medium">
            {business.rating_avg !== null && business.rating_avg !== undefined ? (
              <>
                <i className="bi bi-star-fill me-1" style={{ color: 'var(--color-accent)' }} aria-hidden="true" />
                {business.rating_avg.toFixed(1)}{' '}
                <span className="cbh-muted">({business.rating_count})</span>
              </>
            ) : (
              <span className="cbh-muted">New</span>
            )}
          </span>
          <span className="cbh-muted text-truncate" style={{ maxWidth: '55%' }}>
            <i className="bi bi-geo-alt me-1" aria-hidden="true" />
            {business.location_description}
          </span>
        </div>
      </div>
    </article>
  );
}

export function ListingCard({ listing }) {
  const unavailable = listing.availability_status === 'unavailable';
  const firstImg = listing.images?.[0];

  return (
    <article
      className="cbh-card cbh-card-listing h-100 d-flex flex-column"
      style={unavailable ? { opacity: 0.72 } : undefined}
    >
      <ImageWithFallback
        urls={firstImg?.urls}
        alt={firstImg?.alt_text || listing.name}
        ratio="var(--ratio-square)"
        icon={listing.listing_type === 'service' ? 'bi-briefcase' : 'bi-box-seam'}
      />
      <div className="p-3 d-flex flex-column flex-grow-1 gap-2">
        <div className="d-flex justify-content-between align-items-center gap-2">
          <span className="cbh-eyebrow">{listing.listing_type}</span>
          {listing.accepts_bookings && !unavailable && (
            <span className="cbh-badge cbh-badge-neutral">
              <i className="bi bi-calendar-check" aria-hidden="true" />
              <span>Bookable</span>
            </span>
          )}
          {unavailable && <StatusBadge status="unavailable" />}
        </div>
        <h4 className="cbh-h4 m-0 cbh-clamp-2">
          <Link to={`/listings/${listing.id}`} className="cbh-card-link">
            {listing.name}
          </Link>
        </h4>
        <div className="mt-auto pt-1">
          <Price price={listing.price} priceNote={listing.price_note} />
        </div>
      </div>
    </article>
  );
}
