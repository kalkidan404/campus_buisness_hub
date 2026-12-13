import { useState } from 'react';
import { formatRelativeTime } from '../utils/format';
import { Button, StatusBadge } from './Primitives';

export function RatingStars({ rating, count, showStars = false }) {
  if (rating === null || rating === undefined) {
    return <span className="cbh-muted small">No reviews yet</span>;
  }
  const rounded = Math.round(rating);
  return (
    <span
      className="d-inline-flex align-items-center gap-1"
      aria-label={`Rated ${rating.toFixed(1)} out of 5 from ${count} reviews`}
    >
      {showStars ? (
        <span aria-hidden="true" style={{ color: 'var(--color-accent)' }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <i key={n} className={`bi ${n <= rounded ? 'bi-star-fill' : 'bi-star'} me-1`} />
          ))}
        </span>
      ) : (
        <i className="bi bi-star-fill" style={{ color: 'var(--color-accent)' }} aria-hidden="true" />
      )}
      <span className="fw-medium cbh-tabular">{rating.toFixed(1)}</span>
      {count !== undefined && <span className="cbh-muted small">({count})</span>}
    </span>
  );
}

export function RatingInput({ value, onChange, error }) {
  const [hover, setHover] = useState(0);
  const active = hover || value;

  return (
    <div className="cbh-field">
      <span className="cbh-label">Your rating</span>
      <div className="d-flex align-items-center gap-1" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            className="cbh-icon-btn"
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            onClick={() => onChange(star)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                e.preventDefault();
                onChange(Math.min(5, (value || 0) + 1));
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                e.preventDefault();
                onChange(Math.max(1, (value || 2) - 1));
              }
            }}
          >
            <i
              className={`bi ${star <= active ? 'bi-star-fill' : 'bi-star'}`}
              style={{ fontSize: 22, color: star <= active ? 'var(--color-accent)' : 'var(--color-text-muted)' }}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
      {error && (
        <div className="cbh-field-error" role="alert">
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

export function ReviewItem({ review, canReport, onReport, onEdit }) {
  const edited = review.updated_at && review.created_at && review.updated_at !== review.created_at;

  return (
    <article className="cbh-surface mb-3">
      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
        <div>
          <div className="fw-bold">{review.reviewer_display}</div>
          <div className="d-flex align-items-center gap-2 small cbh-muted">
            <span aria-label={`${review.rating} out of 5 stars`} style={{ color: 'var(--color-accent)' }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <i key={n} className={`bi ${n <= review.rating ? 'bi-star-fill' : 'bi-star'} me-1`} aria-hidden="true" />
              ))}
            </span>
            <span title={review.created_at}>{formatRelativeTime(review.created_at)}</span>
            {edited && <span>· Edited</span>}
            {review.status === 'hidden' && <StatusBadge status="hidden" />}
          </div>
        </div>
        <div className="d-flex gap-1">
          {review.is_mine && onEdit && (
            <Button variant="ghost" size="sm" onClick={() => onEdit(review)}>
              Edit
            </Button>
          )}
          {!review.is_mine && canReport && onReport && (
            <Button variant="ghost" size="sm" onClick={() => onReport(review)}>
              Report
            </Button>
          )}
        </div>
      </div>
      {review.comment && (
        <p className="m-0 cbh-measure" style={{ whiteSpace: 'pre-line' }}>
          {review.comment}
        </p>
      )}
    </article>
  );
}
