import { Link } from 'react-router-dom';
import { displayCategoryName, formatPrice } from '../utils/format';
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
        <span className="cbh-hero-card-badge">{displayCategoryName(business.category?.name) || 'Business'}</span>
        {business.logo_url && (
          <div className="cbh-logo-badge">
            <img src={business.logo_url} alt="" loading="lazy" />
          </div>
        )}
      </div>
      <div className="p-3 d-flex flex-column flex-grow-1 gap-2">
        <h3 className="cbh-h3 m-0 cbh-clamp-2" style={{ fontSize: '1.25rem' }}>
          <Link to={`/businesses/${business.id}`} className="cbh-card-link">
            {business.name}
          </Link>
        </h3>
        <p className="cbh-muted small m-0 cbh-clamp-2">{business.short_description}</p>
        <div className="mt-auto pt-2 d-flex justify-content-between align-items-center gap-2 small">
          <span className="fw-semibold">
            {business.rating_avg !== null && business.rating_avg !== undefined ? (
              <>
                <i className="bi bi-star-fill me-1" style={{ color: 'var(--gold)' }} aria-hidden="true" />
                {business.rating_avg.toFixed(1)}{' '}
                <span className="cbh-muted fw-normal">({business.rating_count})</span>
              </>
            ) : (
              <span className="cbh-muted fw-normal">New</span>
            )}
          </span>
          <span className="cbh-muted text-truncate" style={{ maxWidth: '58%' }}>
            <i className="bi bi-geo-alt me-1" aria-hidden="true" />
            {business.location_description}
          </span>
        </div>
      </div>
    </article>
  );
}

export function ExploreBusinessCard({ business }) {
  return (
    <article className="cbh-explore-card">
      <Link to={`/businesses/${business.id}`} className="cbh-explore-cover text-decoration-none">
        <ImageWithFallback
          src={business.cover_url}
          alt={business.name}
          ratio="var(--ratio-card)"
          icon="bi-shop"
          className="h-100"
        />
        <span className="cbh-hero-card-badge">{displayCategoryName(business.category?.name) || 'Business'}</span>
      </Link>

      <div className="d-flex flex-column justify-content-between gap-3 min-w-0">
        <div>
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <div className="d-flex flex-wrap align-items-center gap-2 min-w-0">
              <h3 className="m-0">
                <Link to={`/businesses/${business.id}`} className="cbh-explore-title">
                  {business.name}
                </Link>
              </h3>
              <span className="cbh-mint-pill">
                <i className="bi bi-shield-check" aria-hidden="true" />
                <span>Verified</span>
              </span>
            </div>
            {business.logo_url && (
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  border: '1px solid var(--line)',
                  flexShrink: 0,
                }}
              >
                <img src={business.logo_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            )}
          </div>

          <div className="d-flex align-items-center gap-2 small mb-2">
            {business.rating_avg !== null && business.rating_avg !== undefined ? (
              <>
                <i className="bi bi-star-fill" style={{ color: 'var(--gold)' }} aria-hidden="true" />
                <span className="fw-bold">{business.rating_avg.toFixed(1)}</span>
                <span className="cbh-muted">({business.rating_count} reviews)</span>
              </>
            ) : (
              <span className="cbh-muted">New on Campus Hub</span>
            )}
          </div>

          <p className="cbh-muted small mb-2" style={{ lineHeight: 1.6 }}>
            {business.short_description}
          </p>

          <div className="d-flex flex-wrap align-items-center gap-3 small cbh-muted">
            <span>
              <i className="bi bi-geo-alt me-1" aria-hidden="true" />
              {business.location_description}
            </span>
            {business.opening_hours && (
              <span>
                <i className="bi bi-clock me-1" aria-hidden="true" />
                {business.opening_hours}
              </span>
            )}
          </div>
        </div>

        <div className="pt-3" style={{ borderTop: '1px solid var(--line)' }}>
          <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
            <span className="small fw-bold">Products &amp; services</span>
            {(!business.listings_preview || business.listings_preview.length === 0) && (
              <Link to={`/businesses/${business.id}`} className="cbh-btn cbh-btn-primary cbh-btn-sm">
                <span>View offerings</span>
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </Link>
            )}
          </div>

          {business.listings_preview && business.listings_preview.length > 0 && (
            <div className="cbh-offering-grid">
              {business.listings_preview.map((item) => {
                const formatted = formatPrice(item.price);
                return (
                  <div key={item.id} className="cbh-offering-card">
                    <div className="d-flex align-items-center gap-2 min-w-0">
                      <div className="cbh-offering-thumb">
                        {item.thumb_url ? (
                          <img src={item.thumb_url} alt={item.name} loading="lazy" />
                        ) : (
                          <i
                            className={`bi ${item.listing_type === 'service' ? 'bi-briefcase' : 'bi-box-seam'} cbh-muted`}
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="fw-bold small text-truncate">{item.name}</div>
                        <div className="small cbh-muted text-truncate">
                          {formatted || 'Contact for price'}
                        </div>
                      </div>
                    </div>
                    <Link to={`/listings/${item.id}`} className="cbh-btn cbh-btn-primary cbh-btn-sm flex-shrink-0">
                      {item.accepts_bookings ? 'Book' : 'Order'}
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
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
            <span className="cbh-mint-pill">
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
        <div className="mt-auto pt-1 d-flex align-items-center justify-content-between gap-2">
          <Price price={listing.price} priceNote={listing.price_note} />
          <Link to={`/listings/${listing.id}`} className="cbh-btn cbh-btn-primary cbh-btn-sm">
            {listing.accepts_bookings ? 'Book' : 'View'}
          </Link>
        </div>
      </div>
    </article>
  );
}
