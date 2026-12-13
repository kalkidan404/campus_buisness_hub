import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { TextArea } from '../components/FormControls';
import { Modal } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import { Button, ImageWithFallback, StatTile, StatusBadge } from '../components/Primitives';
import { CategoryChip, SearchField } from '../components/SearchField';
import { WorkspaceLayout } from '../components/Shell';
import { EmptyState, ErrorState, SkeletonRow } from '../components/States';
import { useToast } from '../context/ToastContext';
import { formatRelativeTime } from '../utils/format';

// INC-008: 4 primary tabs + More (Categories, Activity)
const ADMIN_PRIMARY_NAV = [
  { to: '/admin', label: 'Overview', icon: 'bi-speedometer2', end: true },
  { to: '/admin/businesses', label: 'Businesses', icon: 'bi-shop' },
  { to: '/admin/users', label: 'Users', icon: 'bi-people' },
  { to: '/admin/reviews', label: 'Reviews', icon: 'bi-flag' },
];

const ADMIN_MORE_NAV = [
  { to: '/admin/categories', label: 'Categories', icon: 'bi-tags' },
  { to: '/admin/activity', label: 'Activity', icon: 'bi-clock-history' },
];

export function AdminShell({ children }) {
  return (
    <WorkspaceLayout items={ADMIN_PRIMARY_NAV} moreItems={ADMIN_MORE_NAV}>
      {children}
    </WorkspaceLayout>
  );
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [pendingList, setPendingList] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, p, a] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/businesses?status=pending&per_page=5'),
        api.get('/admin/activity?per_page=10'),
      ]);
      setStats(s);
      setPendingList(p?.items || []);
      setActivity(a?.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const totalUsers = stats
    ? (stats.users.student || 0) + (stats.users.owner || 0) + (stats.users.admin || 0)
    : 0;
  const totalBookings = stats
    ? (stats.bookings.pending || 0) +
      (stats.bookings.accepted || 0) +
      (stats.bookings.declined || 0) +
      (stats.bookings.cancelled || 0)
    : 0;

  return (
    <AdminShell>
      <h1 className="cbh-h1 mb-4">Overview</h1>

      {loading ? (
        <SkeletonRow />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <>
          <div className="row g-3 mb-5">
            <div className="col-6 col-md-4 col-xl">
              <StatTile
                label="Pending"
                value={stats.pending_businesses}
                subtitle="Awaiting review"
                to="/admin/businesses?status=pending"
                emphasized
              />
            </div>
            <div className="col-6 col-md-4 col-xl">
              <StatTile
                label="Approved"
                value={stats.approved_businesses}
                to="/admin/businesses?status=approved"
              />
            </div>
            <div className="col-6 col-md-4 col-xl">
              <StatTile label="Users" value={totalUsers} to="/admin/users" />
            </div>
            <div className="col-6 col-md-6 col-xl">
              <StatTile label="Bookings" value={totalBookings} />
            </div>
            <div className="col-12 col-md-6 col-xl">
              <StatTile label="Open reports" value={stats.open_reports} to="/admin/reviews" />
            </div>
          </div>

          {totalBookings > 0 && (
            <div className="cbh-surface mb-5">
              <div className="cbh-eyebrow mb-2">Bookings by status</div>
              <div
                className="d-flex rounded overflow-hidden mb-2"
                style={{ height: 10, backgroundColor: 'var(--color-bg-sunken)' }}
              >
                <div
                  style={{
                    width: `${(stats.bookings.pending / totalBookings) * 100}%`,
                    backgroundColor: 'var(--color-warning-text)',
                  }}
                  title={`Pending: ${stats.bookings.pending}`}
                />
                <div
                  style={{
                    width: `${(stats.bookings.accepted / totalBookings) * 100}%`,
                    backgroundColor: 'var(--color-primary)',
                  }}
                  title={`Accepted: ${stats.bookings.accepted}`}
                />
                <div
                  style={{
                    width: `${(stats.bookings.declined / totalBookings) * 100}%`,
                    backgroundColor: 'var(--color-danger-text)',
                  }}
                  title={`Declined: ${stats.bookings.declined}`}
                />
                <div
                  style={{
                    width: `${(stats.bookings.cancelled / totalBookings) * 100}%`,
                    backgroundColor: 'var(--color-border-strong)',
                  }}
                  title={`Cancelled: ${stats.bookings.cancelled}`}
                />
              </div>
              <div className="d-flex flex-wrap gap-3 small cbh-muted">
                <span>Pending: {stats.bookings.pending}</span>
                <span>Accepted: {stats.bookings.accepted}</span>
                <span>Declined: {stats.bookings.declined}</span>
                <span>Cancelled: {stats.bookings.cancelled}</span>
              </div>
            </div>
          )}

          <div className="row g-4">
            <div className="col-12 col-lg-6">
              <div className="d-flex justify-content-between align-items-baseline mb-3">
                <h2 className="cbh-h3 m-0">Awaiting review</h2>
                <Link to="/admin/businesses" className="small">
                  View all
                </Link>
              </div>
              {pendingList.length === 0 ? (
                <div className="cbh-surface cbh-muted small">No pending submissions.</div>
              ) : (
                pendingList.map((b) => (
                  <Link
                    key={b.id}
                    to={`/admin/businesses/${b.id}`}
                    className="cbh-surface d-flex justify-content-between align-items-center mb-2 text-decoration-none"
                  >
                    <div>
                      <div className="fw-bold">{b.name}</div>
                      <div className="small cbh-muted">
                        {b.owner?.full_name} · {formatRelativeTime(b.submitted_at)}
                      </div>
                    </div>
                    <StatusBadge status={b.status} />
                  </Link>
                ))
              )}
            </div>

            <div className="col-12 col-lg-6">
              <div className="d-flex justify-content-between align-items-baseline mb-3">
                <h2 className="cbh-h3 m-0">Recent activity</h2>
                <Link to="/admin/activity" className="small">
                  Full log
                </Link>
              </div>
              {activity.length === 0 ? (
                <div className="cbh-surface cbh-muted small">No activity recorded yet.</div>
              ) : (
                <div className="cbh-surface">
                  {activity.map((a) => (
                    <div key={a.id} className="py-2 border-bottom small d-flex justify-content-between gap-2">
                      <span>
                        <strong>{a.actor?.full_name || 'System'}</strong> · {a.action}
                      </span>
                      <span className="cbh-muted text-nowrap">{formatRelativeTime(a.created_at)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </AdminShell>
  );
}

export function AdminBusinessesPage() {
  const [status, setStatus] = useState('pending');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, page: 1, per_page: 12 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ page: String(page), per_page: '12' });
      if (status) qs.set('status', status);
      if (q.trim()) qs.set('q', q.trim());
      const res = await api.get(`/admin/businesses?${qs.toString()}`);
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status, page, q]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AdminShell>
      <h1 className="cbh-h1 mb-4">Businesses</h1>
      <div className="mb-3">
        <SearchField value={q} onChange={setQ} onSubmit={setQ} placeholder="Search by business or owner name…" />
      </div>
      <div className="cbh-chips-row mb-4">
        {[
          { value: 'pending', label: 'Pending' },
          { value: 'approved', label: 'Approved' },
          { value: 'rejected', label: 'Rejected' },
          { value: 'suspended', label: 'Suspended' },
          { value: '', label: 'All' },
        ].map((t) => (
          <CategoryChip
            key={t.label}
            label={t.label}
            selected={status === t.value}
            onClick={() => {
              setStatus(t.value);
              setPage(1);
            }}
          />
        ))}
      </div>

      {loading ? (
        <SkeletonRow />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : data.items.length === 0 ? (
        <EmptyState icon="bi-shop" title="No businesses in this view" />
      ) : (
        <>
          {data.items.map((b) => (
            <Link
              key={b.id}
              to={`/admin/businesses/${b.id}`}
              className="cbh-surface mb-3 d-flex justify-content-between align-items-center gap-3 text-decoration-none"
            >
              <div className="d-flex align-items-center gap-3">
                <div style={{ width: 52, flexShrink: 0 }}>
                  <ImageWithFallback src={b.logo_url} alt={b.name} ratio="1 / 1" />
                </div>
                <div>
                  <div className="fw-bold">{b.name}</div>
                  <div className="small cbh-muted">
                    {b.category?.name} · Owner: {b.owner?.full_name} ({b.owner?.email})
                  </div>
                </div>
              </div>
              <StatusBadge status={b.status} />
            </Link>
          ))}
          <Pagination page={data.page} perPage={data.per_page} total={data.total} onPageChange={setPage} />
        </>
      )}
    </AdminShell>
  );
}

export function AdminBusinessDetailPage() {
  const { id } = useParams();
  const { addToast } = useToast();
  const [biz, setBiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionMode, setActionMode] = useState(null); // 'reject' | 'suspend'
  const [reason, setReason] = useState('');
  const [fields, setFields] = useState({});
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/admin/businesses/${id}`);
      setBiz(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSimpleAction = async (endpoint, msg) => {
    setBusy(true);
    try {
      await api.post(`/admin/businesses/${id}/${endpoint}`, {});
      addToast(msg);
      load();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleReasonSubmit = async (e) => {
    e.preventDefault();
    setFields({});
    setBusy(true);
    try {
      await api.post(`/admin/businesses/${id}/${actionMode}`, { reason });
      addToast(actionMode === 'reject' ? 'Business rejected.' : 'Business suspended.');
      setActionMode(null);
      setReason('');
      load();
    } catch (err) {
      if (err.fields) setFields(err.fields);
      else addToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminShell>
      <div className="mb-3 small">
        <Link to="/admin/businesses">
          <i className="bi bi-arrow-left me-1" aria-hidden="true" /> Back to businesses
        </Link>
      </div>

      {loading ? (
        <SkeletonRow />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <>
          <div className="cbh-surface mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <div className="cbh-eyebrow mb-1">{biz.category?.name}</div>
              <h1 className="cbh-h1 m-0">{biz.name}</h1>
              <div className="mt-2">
                <StatusBadge status={biz.status} />
              </div>
              {biz.status_reason && (
                <div className="small mt-2" style={{ color: 'var(--color-danger-text)' }}>
                  Reason: {biz.status_reason}
                </div>
              )}
            </div>
            <div className="d-flex flex-wrap gap-2">
              {biz.status === 'pending' && (
                <>
                  <Button loading={busy} onClick={() => handleSimpleAction('approve', 'Business approved.')}>
                    Approve
                  </Button>
                  <Button
                    variant="danger"
                    disabled={busy}
                    onClick={() => {
                      setActionMode('reject');
                      setReason('');
                      setFields({});
                    }}
                  >
                    Reject
                  </Button>
                </>
              )}
              {biz.status === 'approved' && (
                <Button
                  variant="danger"
                  disabled={busy}
                  onClick={() => {
                    setActionMode('suspend');
                    setReason('');
                    setFields({});
                  }}
                >
                  Suspend
                </Button>
              )}
              {biz.status === 'suspended' && (
                <Button loading={busy} onClick={() => handleSimpleAction('reinstate', 'Business reinstated.')}>
                  Reinstate
                </Button>
              )}
            </div>
          </div>

          <div className="cbh-surface mb-4">
            <h2 className="cbh-h3 mb-3">Submission details</h2>
            <p className="cbh-measure">{biz.description}</p>
            <div className="small cbh-muted">
              <div>Location: {biz.location_description}</div>
              {biz.opening_hours && <div>Hours: {biz.opening_hours}</div>}
              {biz.contact_phone && <div>Phone: {biz.contact_phone}</div>}
              {biz.contact_telegram && <div>Telegram: @{biz.contact_telegram}</div>}
              {biz.owner && (
                <div>
                  Owner: {biz.owner.full_name} ({biz.owner.email})
                </div>
              )}
            </div>
          </div>
        </>
      )}

      <Modal
        open={Boolean(actionMode)}
        onClose={() => setActionMode(null)}
        title={actionMode === 'reject' ? 'Reject business' : 'Suspend business'}
      >
        <form onSubmit={handleReasonSubmit}>
          <TextArea
            label="Reason (required, 5–300 characters)"
            value={reason}
            maxLength={300}
            onChange={(e) => setReason(e.target.value)}
            error={fields.reason}
            required
          />
          <div className="d-flex justify-content-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setActionMode(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={busy}>
              Confirm
            </Button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
