import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { BookingRow } from '../components/BookingRow';
import { ListingCard } from '../components/Cards';
import { TextArea, TextInput } from '../components/FormControls';
import { Modal, ConfirmDialog } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import { Button, StatusBadge } from '../components/Primitives';
import { WorkspaceLayout } from '../components/Shell';
import { EmptyState, ErrorState, SkeletonRow } from '../components/States';
import { useToast } from '../context/ToastContext';
import { formatRelativeTime } from '../utils/format';

const OWNER_NAV = [
  { to: '/owner', label: 'Overview', icon: 'bi-house', end: true },
  { to: '/owner/business', label: 'Profile', icon: 'bi-shop' },
  { to: '/owner/listings', label: 'Listings', icon: 'bi-box-seam' },
  { to: '/owner/bookings', label: 'Bookings', icon: 'bi-calendar-check' },
  { to: '/owner/announcements', label: 'Updates', icon: 'bi-megaphone' },
];

export function OwnerShell({ children }) {
  return <WorkspaceLayout items={OWNER_NAV}>{children}</WorkspaceLayout>;
}

export function OwnerDashboardPage() {
  const { addToast } = useToast();
  const [biz, setBiz] = useState(null);
  const [noBiz, setNoBiz] = useState(false);
  const [pendingBookings, setPendingBookings] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [declineTarget, setDeclineTarget] = useState(null);
  const [declineReason, setDeclineReason] = useState('');

  const load = async () => {
    setLoading(true);
    setNoBiz(false);
    setError(null);
    try {
      const b = await api.get('/owner/business');
      setBiz(b);
      const [bk, lst] = await Promise.all([
        api.get('/owner/bookings?status=pending&per_page=3'),
        api.get('/owner/listings'),
      ]);
      setPendingBookings(bk?.items || []);
      setListings((lst || []).slice(0, 4));
    } catch (err) {
      if (err.status === 404) setNoBiz(true);
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAccept = async (bk) => {
    setBusyId(bk.id);
    try {
      await api.post(`/owner/bookings/${bk.id}/accept`, {});
      addToast('Booking accepted.');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeclineSubmit = async (e) => {
    e.preventDefault();
    if (!declineTarget) return;
    setBusyId(declineTarget.id);
    try {
      await api.post(`/owner/bookings/${declineTarget.id}/decline`, {
        reason: declineReason || undefined,
      });
      setDeclineTarget(null);
      setDeclineReason('');
      addToast('Booking declined.');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <OwnerShell>
      <h1 className="cbh-h1 mb-4">Owner overview</h1>

      {loading ? (
        <SkeletonRow />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : noBiz ? (
        <EmptyState
          icon="bi-shop"
          title="Register your campus business"
          message="Set up your business profile to submit it for admin approval and start listing products or services."
          action={
            <Link to="/owner/business" className="cbh-btn cbh-btn-primary">
              Register your business
            </Link>
          }
        />
      ) : (
        <>
          <div className="cbh-surface mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
              <div>
                <div className="cbh-eyebrow mb-1">{biz.category?.name}</div>
                <h2 className="cbh-h2 mb-2">{biz.name}</h2>
                <StatusBadge status={biz.status} />
                {biz.status === 'pending' && (
                  <p className="cbh-muted small mt-2 mb-0">Awaiting administrator approval.</p>
                )}
                {biz.status === 'rejected' && (
                  <p className="small mt-2 mb-0" style={{ color: 'var(--color-danger-text)' }}>
                    Reason: {biz.status_reason}
                  </p>
                )}
                {biz.status === 'suspended' && (
                  <p className="small mt-2 mb-0" style={{ color: 'var(--color-danger-text)' }}>
                    Suspended: {biz.status_reason}
                  </p>
                )}
              </div>

              <div className="d-flex flex-wrap gap-2">
                {biz.status === 'rejected' ? (
                  <Link to="/owner/business" className="cbh-btn cbh-btn-primary btn-sm">
                    Edit and resubmit
                  </Link>
                ) : (
                  <Link to="/owner/business" className="cbh-btn cbh-btn-secondary cbh-btn-sm">
                    Edit profile
                  </Link>
                )}
                <Link to={`/businesses/${biz.id}`} className="cbh-btn cbh-btn-ghost cbh-btn-sm">
                  View public page
                </Link>
              </div>
            </div>
          </div>

          {biz.status === 'approved' && (
            <div className="d-flex flex-wrap gap-2 mb-4">
              <Link to="/owner/listings/new" className="cbh-btn cbh-btn-primary">
                Add listing
              </Link>
              <Link to="/owner/announcements" className="cbh-btn cbh-btn-secondary">
                Post update
              </Link>
            </div>
          )}

          <section className="mb-4">
            <div className="d-flex justify-content-between align-items-baseline mb-3">
              <h2 className="cbh-h3 m-0">Needs attention ({pendingBookings.length})</h2>
              <Link to="/owner/bookings" className="small">
                All bookings
              </Link>
            </div>
            {pendingBookings.length === 0 ? (
              <div className="cbh-surface cbh-muted small">No pending booking requests right now.</div>
            ) : (
              pendingBookings.map((bk) => (
                <BookingRow
                  key={bk.id}
                  booking={bk}
                  variant="owner"
                  busyId={busyId}
                  onAccept={handleAccept}
                  onDecline={(b) => {
                    setDeclineTarget(b);
                    setDeclineReason('');
                  }}
                />
              ))
            )}
          </section>

          <Modal
            open={Boolean(declineTarget)}
            onClose={() => setDeclineTarget(null)}
            title="Decline booking request"
          >
            <form onSubmit={handleDeclineSubmit}>
              <TextArea
                label="Reason (optional)"
                value={declineReason}
                maxLength={300}
                onChange={(e) => setDeclineReason(e.target.value)}
                helper="Let the student know why or suggest another time."
              />
              <div className="d-flex justify-content-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setDeclineTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="danger" loading={busyId === declineTarget?.id}>
                  Decline request
                </Button>
              </div>
            </form>
          </Modal>

          <section>
            <div className="d-flex justify-content-between align-items-baseline mb-3">
              <h2 className="cbh-h3 m-0">Your listings</h2>
              <Link to="/owner/listings" className="small">
                Manage listings
              </Link>
            </div>
            {listings.length === 0 ? (
              <div className="cbh-surface cbh-muted small">No listings added yet.</div>
            ) : (
              <div className="row g-3">
                {listings.map((lst) => (
                  <div key={lst.id} className="col-6 col-md-3">
                    <ListingCard listing={lst} />
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </OwnerShell>
  );
}

export function OwnerAnnouncementsPage() {
  const { addToast } = useToast();
  const [biz, setBiz] = useState(null);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, page: 1, per_page: 12 });
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [fields, setFields] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [b, a] = await Promise.all([
        api.get('/owner/business'),
        api.get(`/owner/announcements?page=${page}`),
      ]);
      setBiz(b);
      setData(a);
    } catch {
      setBiz(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePublish = async (e) => {
    e.preventDefault();
    setFields({});
    setSaving(true);
    try {
      await api.post('/owner/announcements', { title, body });
      setTitle('');
      setBody('');
      addToast('Update published.');
      load();
    } catch (err) {
      if (err.fields) setFields(err.fields);
      else addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.del(`/owner/announcements/${deleteTarget.id}`);
      setDeleteTarget(null);
      addToast('Update deleted.');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <OwnerShell>
      <h1 className="cbh-h1 mb-4">Updates</h1>
      {loading ? (
        <SkeletonRow />
      ) : !biz ? (
        <EmptyState
          icon="bi-shop"
          title="Register your business first"
          action={
            <Link to="/owner/business" className="cbh-btn cbh-btn-primary">
              Register business
            </Link>
          }
        />
      ) : (
        <>
          <div className="cbh-surface mb-4">
            <h2 className="cbh-h3 mb-3">Post an update</h2>
            {biz.status !== 'approved' && (
              <div className="cbh-muted small mb-3">
                Updates can be posted once your business is approved.
              </div>
            )}
            <form onSubmit={handlePublish}>
              <TextInput
                label="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                error={fields.title}
                disabled={biz.status !== 'approved'}
                required
              />
              <TextArea
                label="Message"
                value={body}
                maxLength={1000}
                onChange={(e) => setBody(e.target.value)}
                error={fields.body}
                disabled={biz.status !== 'approved'}
                required
              />
              <Button type="submit" loading={saving} disabled={biz.status !== 'approved'}>
                Publish update
              </Button>
            </form>
          </div>

          {data.items.length === 0 ? (
            <EmptyState icon="bi-megaphone" title="No updates yet" message="Share hours changes or campus specials." />
          ) : (
            <>
              {data.items.map((ann) => (
                <div key={ann.id} className="cbh-surface mb-3 d-flex justify-content-between align-items-start gap-3">
                  <div>
                    <div className="small cbh-muted mb-1">{formatRelativeTime(ann.created_at)}</div>
                    <h3 className="cbh-h4 mb-1">{ann.title}</h3>
                    <p className="m-0 cbh-measure">{ann.body}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(ann)}>
                    Delete
                  </Button>
                </div>
              ))}
              <Pagination page={data.page} perPage={data.per_page} total={data.total} onPageChange={setPage} />
            </>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete update?"
        message="This update will be permanently removed from your public profile."
        confirmLabel="Delete"
        destructive
      />
    </OwnerShell>
  );
}
