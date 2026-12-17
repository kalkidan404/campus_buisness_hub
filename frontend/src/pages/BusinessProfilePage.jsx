import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { ListingCard } from '../components/Cards';
import { SelectField, TextArea } from '../components/FormControls';
import { Lightbox } from '../components/Lightbox';
import { Modal } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import { Button, ImageWithFallback, StatusBadge } from '../components/Primitives';
import { RatingInput, RatingStars, ReviewItem } from '../components/Rating';
import { NotFoundPage } from '../components/RouteGuard';
import { EmptyState, ErrorState, SkeletonCard } from '../components/States';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatRelativeTime } from '../utils/format';

export function BusinessProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [biz, setBiz] = useState(null);
  const [listings, setListings] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [reviewsData, setReviewsData] = useState(null);
  const [revPage, setRevPage] = useState(1);
  const [listingTab, setListingTab] = useState('all');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);

  // Review modal state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewFields, setReviewFields] = useState({});
  const [savingReview, setSavingReview] = useState(false);

  // Report modal state
  const [reportingReview, setReportingReview] = useState(null);
  const [reportReason, setReportReason] = useState('spam');
  const [reportDetails, setReportDetails] = useState('');
  const [reportFields, setReportFields] = useState({});
  const [savingReport, setSavingReport] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setNotFound(false);
    setError(null);
    try {
      const [b, l, a, r] = await Promise.all([
        api.get(`/businesses/${id}`),
        api.get(`/businesses/${id}/listings`),
        api.get(`/businesses/${id}/announcements?per_page=3`),
        api.get(`/businesses/${id}/reviews?page=1&per_page=10`),
      ]);
      setBiz(b);
      setListings(l || []);
      setAnnouncements(a?.items || []);
      setReviewsData(r);
    } catch (err) {
      if (err.status === 404) setNotFound(true);
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadReviewsPage = async (page) => {
    setRevPage(page);
    try {
      const r = await api.get(`/businesses/${id}/reviews?page=${page}&per_page=10`);
      setReviewsData(r);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="cbh-container py-5">
        <div className="cbh-skeleton mb-4" style={{ aspectRatio: '21 / 9', width: '100%' }} />
        <SkeletonCard />
      </div>
    );
  }

  if (notFound) return <NotFoundPage />;
  if (error) {
    return (
      <div className="cbh-container py-5">
        <ErrorState message={error} onRetry={loadAll} />
      </div>
    );
  }

  const filteredListings =
    listingTab === 'all' ? listings : listings.filter((l) => l.listing_type === listingTab);

  const openWriteReview = () => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(location.pathname)}`);
      return;
    }
    const mine = reviewsData?.my_review;
    setEditingReview(mine || null);
    setRating(mine ? mine.rating : 5);
    setComment(mine?.comment || '');
    setReviewFields({});
    setReviewModalOpen(true);
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    setReviewFields({});
    setSavingReview(true);
    try {
      if (editingReview) {
        await api.patch(`/reviews/${editingReview.id}`, { rating, comment });
        addToast('Review updated.');
      } else {
        await api.post(`/businesses/${id}/reviews`, { rating, comment });
        addToast('Review submitted.');
      }
      setReviewModalOpen(false);
      loadAll();
    } catch (err) {
      if (err.fields) setReviewFields(err.fields);
      else addToast(err.message, 'error');
    } finally {
      setSavingReview(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setReportFields({});
    setSavingReport(true);
    try {
      await api.post(`/reviews/${reportingReview.id}/report`, {
        reason: reportReason,
        details: reportDetails || undefined,
      });
      setReportingReview(null);
      setReportDetails('');
      addToast('Report submitted for moderation.');
    } catch (err) {
      if (err.fields) setReportFields(err.fields);
      else addToast(err.message, 'error');
    } finally {
      setSavingReport(false);
    }
  };

  const canWriteReview = !user || user.role === 'student';

  return (
    <div className="cbh-container py-4">
      <div className="mb-3">
        <Link to="/businesses" className="small fw-semibold text-decoration-none d-inline-flex align-items-center gap-1">
          <i className="bi bi-chevron-left" aria-hidden="true" />
          <span>Back to directory</span>
        </Link>
      </div>
      {biz.status && biz.status !== 'approved' && (
        <div className="cbh-surface mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-2">
            <StatusBadge status={biz.status} />
            <span>
              {biz.status === 'pending' && 'This business is awaiting admin approval and is not public yet.'}
              {biz.status === 'rejected' && `Rejected: ${biz.status_reason || 'Please review and resubmit.'}`}
              {biz.status === 'suspended' && `Suspended: ${biz.status_reason || 'Contact administration.'}`}
            </span>
          </div>
          {user?.role === 'owner' && (
            <Link to="/owner/business" className="cbh-btn cbh-btn-secondary cbh-btn-sm">
              Edit business
            </Link>
          )}
        </div>
      )}

      <div className="cbh-cover-wrap">
        <ImageWithFallback
          src={biz.cover_url}
          alt={`${biz.name} cover`}
          ratio="var(--ratio-cover)"
          icon="bi-shop"
          eager
        />
      </div>

      <div className="px-2 px-md-3">
        <div className="cbh-profile-logo">
          {biz.logo_url ? (
            <img src={biz.logo_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <i className="bi bi-shop cbh-muted" style={{ fontSize: 30 }} aria-hidden="true" />
          )}
        </div>

        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3 mt-3 mb-4">
          <div>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              {biz.category?.name && <span className="cbh-mint-pill">{biz.category.name}</span>}
              {(!biz.status || biz.status === 'approved') && (
                <span className="cbh-mint-pill">
                  <i className="bi bi-shield-check" aria-hidden="true" />
                  <span>Verified</span>
                </span>
              )}
            </div>
            <h1 className="cbh-profile-title m-0">{biz.name}</h1>
            <div className="d-flex flex-wrap align-items-center gap-3 mt-2 small">
              <a href="#reviews" className="text-decoration-none">
                <RatingStars rating={biz.rating_avg} count={biz.rating_count} />
              </a>
              <span className="cbh-muted">
                <i className="bi bi-geo-alt me-1" aria-hidden="true" />
                {biz.location_description}
              </span>
              {biz.opening_hours && (
                <span className="cbh-muted">
                  <i className="bi bi-clock me-1" aria-hidden="true" />
                  {biz.opening_hours}
                </span>
              )}
            </div>
          </div>

          <div className="cbh-mobile-contact-bar d-flex gap-2">
            {biz.contact_phone && (
              <a href={`tel:${biz.contact_phone}`} className="cbh-btn cbh-btn-primary flex-grow-1">
                <i className="bi bi-telephone" aria-hidden="true" /> Call
              </a>
            )}
            {biz.contact_telegram && (
              <a
                href={`https://t.me/${biz.contact_telegram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="cbh-btn cbh-btn-secondary flex-grow-1"
              >
                <i className="bi bi-send" aria-hidden="true" /> Telegram
              </a>
            )}
          </div>
        </div>

        <section className="mb-5">
          <h2 className="cbh-h3 mb-2">About</h2>
          <p className="cbh-measure cbh-profile-desc" style={{ whiteSpace: 'pre-line' }}>
            {biz.description}
          </p>
        </section>

        {biz.gallery?.length > 0 && (
          <section className="mb-5">
            <h2 className="cbh-h3 mb-3">Gallery</h2>
            <div className="row g-3">
              {biz.gallery.map((img, idx) => (
                <div key={img.id} className="col-6 col-md-3">
                  <button
                    type="button"
                    className="p-0 border-0 bg-transparent w-100 rounded overflow-hidden"
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={`View gallery image ${idx + 1}`}
                  >
                    <ImageWithFallback urls={img.urls} alt={img.alt_text || biz.name} ratio="4 / 3" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {announcements.length > 0 && (
          <section className="mb-5">
            <h2 className="cbh-h3 mb-3">Updates</h2>
            <div className="row g-3">
              {announcements.map((ann) => (
                <div key={ann.id} className="col-12 col-md-4">
                  <div className="cbh-surface h-100">
                    <div className="cbh-eyebrow mb-1">Update · {formatRelativeTime(ann.created_at)}</div>
                    <h3 className="cbh-h4 mb-2">{ann.title}</h3>
                    <p className="small cbh-muted m-0">{ann.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mb-5">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
            <h2 className="cbh-h2 m-0">Products & services</h2>
            <div className="d-flex gap-2" role="tablist" aria-label="Filter listings">
              {[
                { key: 'all', label: `All (${listings.length})` },
                { key: 'service', label: 'Services' },
                { key: 'product', label: 'Products' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={listingTab === t.key}
                  className="cbh-chip"
                  aria-pressed={listingTab === t.key}
                  onClick={() => setListingTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {filteredListings.length === 0 ? (
            <EmptyState
              icon="bi-box-seam"
              title="No listings yet"
              message="This business has not published any items in this category yet."
            />
          ) : (
            <div className="row g-3">
              {filteredListings.map((lst) => (
                <div key={lst.id} className="col-6 col-md-4 col-lg-3">
                  <ListingCard listing={lst} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section id="reviews" className="mb-5">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div>
              <h2 className="cbh-h2 m-0">Reviews</h2>
              <div className="mt-1">
                <RatingStars rating={reviewsData?.rating_avg} count={reviewsData?.rating_count} showStars />
              </div>
            </div>
            {canWriteReview && (!biz.status || biz.status === 'approved') && (
              <Button variant="primary" onClick={openWriteReview}>
                {reviewsData?.my_review ? 'Edit your review' : 'Write a review'}
              </Button>
            )}
          </div>

          {reviewsData?.rating_count > 0 && (
            <div className="cbh-surface mb-4" style={{ maxWidth: 420 }}>
              {[5, 4, 3, 2, 1].map((star) => {
                const cnt = reviewsData.distribution?.[String(star)] || 0;
                const pct = reviewsData.rating_count ? Math.round((cnt / reviewsData.rating_count) * 100) : 0;
                return (
                  <div key={star} className="d-flex align-items-center gap-2 small mb-1">
                    <span style={{ width: 24 }}>{star}★</span>
                    <div
                      className="flex-grow-1 rounded"
                      style={{ height: 8, backgroundColor: 'var(--color-bg-sunken)', overflow: 'hidden' }}
                    >
                      <div style={{ width: `${pct}%`, height: '100%', backgroundColor: 'var(--color-accent)' }} />
                    </div>
                    <span className="cbh-muted cbh-tabular" style={{ width: 28, textAlign: 'right' }}>
                      {cnt}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {reviewsData?.items?.length === 0 ? (
            <EmptyState
              icon="bi-chat-square-text"
              title="No reviews yet"
              message="Be the first student to share your experience."
            />
          ) : (
            <>
              {reviewsData?.items?.map((rev) => (
                <ReviewItem
                  key={rev.id}
                  review={rev}
                  canReport={user?.role === 'student'}
                  onEdit={openWriteReview}
                  onReport={(r) => {
                    setReportingReview(r);
                    setReportReason('spam');
                    setReportDetails('');
                    setReportFields({});
                  }}
                />
              ))}
              <Pagination
                page={revPage}
                perPage={reviewsData?.per_page || 10}
                total={reviewsData?.total || 0}
                onPageChange={loadReviewsPage}
              />
            </>
          )}
        </section>
      </div>

      <Lightbox
        images={biz.gallery || []}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChange={setLightboxIdx}
      />

      <Modal
        open={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        title={editingReview ? 'Edit your review' : 'Write a review'}
      >
        <form onSubmit={handleSaveReview}>
          <RatingInput value={rating} onChange={setRating} error={reviewFields.rating} />
          <TextArea
            label="Comment (optional)"
            value={comment}
            maxLength={1000}
            onChange={(e) => setComment(e.target.value)}
            error={reviewFields.comment}
          />
          <div className="d-flex justify-content-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setReviewModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={savingReview}>
              {editingReview ? 'Save changes' : 'Submit review'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(reportingReview)}
        onClose={() => setReportingReview(null)}
        title="Report review"
      >
        <form onSubmit={handleReportSubmit}>
          <SelectField
            label="Reason"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            error={reportFields.reason}
          >
            <option value="spam">Spam</option>
            <option value="offensive">Offensive</option>
            <option value="false_info">False information</option>
            <option value="other">Other</option>
          </SelectField>
          <TextArea
            label={reportReason === 'other' ? 'Details (required)' : 'Details (optional)'}
            value={reportDetails}
            maxLength={300}
            onChange={(e) => setReportDetails(e.target.value)}
            error={reportFields.details}
            required={reportReason === 'other'}
          />
          <div className="d-flex justify-content-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setReportingReview(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={savingReport}>
              Submit report
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
