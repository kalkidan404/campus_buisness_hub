import { Link } from 'react-router-dom';
import { formatDate } from '../utils/format';
import { Button, StatusBadge } from './Primitives';

export function BookingRow({ booking, variant = 'student', onCancel, onAccept, onDecline, busyId }) {
  const isBusy = busyId === booking.id;
  const isPending = booking.status === 'pending';

  return (
    <article className="cbh-surface mb-3">
      <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3">
        <div className="flex-grow-1">
          <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
            <span className="fw-bold">{booking.listing?.name}</span>
            <StatusBadge status={booking.status} />
          </div>
          {variant === 'student' && booking.business && (
            <div className="small cbh-muted mb-1">
              <Link to={`/businesses/${booking.business.id}`}>{booking.business.name}</Link>
            </div>
          )}
          {variant === 'owner' && booking.student && (
            <div className="small mb-1">
              <span className="fw-medium">{booking.student.full_name}</span>
              {' · '}
              {booking.student.phone ? (
                <a href={`tel:${booking.student.phone}`}>{booking.student.phone}</a>
              ) : (
                <span className="cbh-muted">No phone provided</span>
              )}
            </div>
          )}
          <div className="small cbh-muted">
            <i className="bi bi-calendar3 me-1" aria-hidden="true" />
            Preferred date: <strong>{formatDate(booking.preferred_date)}</strong>
          </div>
          {booking.details && (
            <p className="small m-0 mt-2 cbh-measure">{booking.details}</p>
          )}
          {booking.status === 'declined' && booking.decline_reason && (
            <div className="small mt-2" style={{ color: 'var(--color-danger-text)' }}>
              Decline reason: {booking.decline_reason}
            </div>
          )}
        </div>

        <div className="d-flex flex-wrap gap-2">
          {variant === 'student' && isPending && onCancel && (
            <Button variant="ghost" size="sm" loading={isBusy} onClick={() => onCancel(booking)}>
              <span style={{ color: 'var(--color-danger-text)' }}>Cancel request</span>
            </Button>
          )}
          {variant === 'owner' && isPending && (
            <>
              <Button variant="primary" size="sm" loading={isBusy} onClick={() => onAccept(booking)}>
                Accept
              </Button>
              <Button variant="secondary" size="sm" disabled={isBusy} onClick={() => onDecline(booking)}>
                Decline
              </Button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
