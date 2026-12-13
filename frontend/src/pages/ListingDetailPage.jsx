import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { DateField, TextArea } from '../components/FormControls';
import { Modal } from '../components/Modal';
import { Button, ImageWithFallback, Price, StatusBadge } from '../components/Primitives';
import { NotFoundPage } from '../components/RouteGuard';
import { ErrorState, SkeletonCard } from '../components/States';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { eatMaxDateString, eatTodayString } from '../utils/format';

export function ListingDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);

  // Booking modal (P-09)
  const [bookOpen, setBookOpen] = useState(false);
  const [prefDate, setPrefDate] = useState(eatTodayString());
  const [details, setDetails] = useState('');
  const [fields, setFields] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(false);

  const loadListing = async () => {
    setLoading(true);
    setNotFound(false);
    setError(null);
    try {
      const res = await api.get(`/listings/${id}`);
      setListing(res);
    } catch (err) {
      if (err.status === 404) setNotFound(true);
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListing();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return (
      <div className="cbh-container py-5">
        <SkeletonCard />
      </div>
    );
  }
  if (notFound) return <NotFoundPage />;
  if (error) {
    return (
      <div className="cbh-container py-5">
        <ErrorState message={error} onRetry={loadListing} />
      </div>
    );
  }

  const unavailable = listing.availability_status === 'unavailable';
  const canBook = listing.listing_type === 'service' && listing.accepts_bookings;
  const biz = listing.business;

  const handleOpenBook = () => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(location.pathname)}`);
      return;
    }
    setBooked(false);
    setFields({});
    setPrefDate(eatTodayString());
    setDetails('');
    setBookOpen(true);
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setFields({});
    setSubmitting(true);
    try {
      await api.post('/bookings', {
        listing_id: listing.id,
        preferred_date: prefDate,
        details: details || undefined,
      });
      setBooked(true);
      addToast('Booking request sent.');
    } catch (err) {
      if (err.fields) setFields(err.fields);
      else addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cbh-container py-5">
      {biz && (
        <div className="mb-3 small">
          <Link to={`/businesses/${biz.id}`}>
            <i className="bi bi-arrow-left me-1" aria-hidden="true" />
            Back to {biz.name}
          </Link>
        </div>
      )}

      <div className="row g-4">
        <div className="col-12 col-md-6">
          <ImageWithFallback
            urls={listing.images?.[0]?.urls}
            alt={listing.images?.[0]?.alt_text || listing.name}
            ratio="4 / 3"
            icon={listing.listing_type === 'service' ? 'bi-briefcase' : 'bi-box-seam'}
            eager
          />
          {listing.images?.length > 1 && (
            <div className="row g-2 mt-2">
              {listing.images.slice(1).map((img) => (
                <div key={img.id} className="col-3">
                  <ImageWithFallback urls={img.urls} alt={img.alt_text || listing.name} ratio="4 / 3" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="col-12 col-md-6">
          <div className="d-flex align-items-center gap-2 mb-2">
            <span className="cbh-eyebrow">{listing.listing_type}</span>
            {unavailable && <StatusBadge status="unavailable" />}
          </div>
          <h1 className="cbh-h1 mb-3">{listing.name}</h1>
          <div className="mb-4">
            <Price price={listing.price} priceNote={listing.price_note} large />
          </div>
          {listing.description && (
            <p className="cbh-measure mb-4" style={{ whiteSpace: 'pre-line' }}>
              {listing.description}
            </p>
          )}

          {canBook && (!user || user.role === 'student') && (
            <div className="mb-4">
              {unavailable ? (
                <Button variant="secondary" disabled>
                  Currently unavailable
                </Button>
              ) : (
                <Button variant="primary" size="lg" onClick={handleOpenBook}>
                  Request booking
                </Button>
              )}
            </div>
          )}

          {biz && (
            <div className="cbh-surface">
              <div className="cbh-eyebrow mb-1">Offered by</div>
              <h2 className="cbh-h3 mb-1">
                <Link to={`/businesses/${biz.id}`}>{biz.name}</Link>
              </h2>
              <div className="small cbh-muted">{biz.location_description}</div>
            </div>
          )}
        </div>
      </div>

      <Modal open={bookOpen} onClose={() => setBookOpen(false)} title={`Request booking: ${listing.name}`}>
        {booked ? (
          <div>
            <p className="mb-4">
              Your booking request has been sent to <strong>{biz?.name}</strong>. You will be notified when they respond.
            </p>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="ghost" onClick={() => setBookOpen(false)}>
                Close
              </Button>
              <Link to="/my/bookings" className="cbh-btn cbh-btn-primary">
                View my bookings
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleBookSubmit}>
            {listing.price_note && <p className="small cbh-muted mb-3">Pricing note: {listing.price_note}</p>}
            <DateField
              label="Preferred date"
              value={prefDate}
              min={eatTodayString()}
              max={eatMaxDateString(180)}
              onChange={(e) => setPrefDate(e.target.value)}
              error={fields.preferred_date}
              required
            />
            <TextArea
              label="Additional details (optional)"
              value={details}
              maxLength={500}
              onChange={(e) => setDetails(e.target.value)}
              helper="Preferred time, quantity, or any helpful notes."
              error={fields.details}
            />
            <div className="d-flex justify-content-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setBookOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Send request
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
