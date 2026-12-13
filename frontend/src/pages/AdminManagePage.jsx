import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { SelectField, TextInput } from '../components/FormControls';
import { ConfirmDialog } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import { Button, StatusBadge } from '../components/Primitives';
import { CategoryChip, SearchField } from '../components/SearchField';
import { EmptyState, ErrorState, SkeletonRow } from '../components/States';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatRelativeTime } from '../utils/format';
import { AdminShell } from './AdminDashboardPage';

export function AdminUsersPage() {
  const { user: me } = useAuth();
  const { addToast } = useToast();
  const [role, setRole] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, page: 1, per_page: 12 });
  const [loading, setLoading] = useState(true);
  const [targetUser, setTargetUser] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(page), per_page: '12' });
      if (role) qs.set('role', role);
      if (q.trim()) qs.set('q', q.trim());
      const res = await api.get(`/admin/users?${qs.toString()}`);
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [role, q, page]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleToggleActive = async () => {
    if (!targetUser) return;
    try {
      await api.patch(`/admin/users/${targetUser.id}`, { is_active: !targetUser.is_active });
      addToast(targetUser.is_active ? 'User deactivated.' : 'User reactivated.');
      setTargetUser(null);
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <AdminShell>
      <h1 className="cbh-h1 mb-4">Users</h1>
      <div className="mb-3">
        <SearchField value={q} onChange={setQ} onSubmit={setQ} placeholder="Search by name or email…" />
      </div>
      <div className="cbh-chips-row mb-4">
        {[
          { value: '', label: 'All' },
          { value: 'student', label: 'Students' },
          { value: 'owner', label: 'Owners' },
          { value: 'admin', label: 'Admins' },
        ].map((t) => (
          <CategoryChip
            key={t.label}
            label={t.label}
            selected={role === t.value}
            onClick={() => {
              setRole(t.value);
              setPage(1);
            }}
          />
        ))}
      </div>

      {loading ? (
        <SkeletonRow />
      ) : data.items.length === 0 ? (
        <EmptyState icon="bi-people" title="No users found" />
      ) : (
        <>
          {data.items.map((u) => (
            <div key={u.id} className="cbh-surface mb-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div>
                <div className="fw-bold">
                  {u.full_name} <span className="cbh-eyebrow ms-2">{u.role}</span>
                </div>
                <div className="small cbh-muted">
                  {u.email} · {u.is_active ? 'Active' : 'Deactivated'}
                </div>
              </div>
              <Button
                variant={u.is_active ? 'ghost' : 'secondary'}
                size="sm"
                disabled={u.id === me?.id}
                onClick={() => setTargetUser(u)}
              >
                {u.is_active ? 'Deactivate' : 'Reactivate'}
              </Button>
            </div>
          ))}
          <Pagination page={data.page} perPage={data.per_page} total={data.total} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(targetUser)}
        onClose={() => setTargetUser(null)}
        onConfirm={handleToggleActive}
        title={targetUser?.is_active ? 'Deactivate user?' : 'Reactivate user?'}
        message={
          targetUser?.is_active
            ? 'This user will be signed out and unable to log in.'
            : 'This user will be able to log in again.'
        }
        confirmLabel={targetUser?.is_active ? 'Deactivate' : 'Reactivate'}
        destructive={Boolean(targetUser?.is_active)}
      />
    </AdminShell>
  );
}

export function AdminCategoriesPage() {
  const { addToast } = useToast();
  const [cats, setCats] = useState([]);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/categories');
      setCats(res || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', { name: newName, sort_order: cats.length + 1 });
      setNewName('');
      addToast('Category created.');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleRename = async (c) => {
    try {
      await api.patch(`/admin/categories/${c.id}`, { name: editName });
      setEditingId(null);
      addToast('Category renamed.');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleMove = async (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= cats.length) return;
    const current = cats[idx];
    const neighbor = cats[targetIdx];
    try {
      await Promise.all([
        api.patch(`/admin/categories/${current.id}`, { sort_order: neighbor.sort_order }),
        api.patch(`/admin/categories/${neighbor.id}`, { sort_order: current.sort_order }),
      ]);
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleToggle = async (c) => {
    try {
      await api.patch(`/admin/categories/${c.id}`, { is_active: !c.is_active });
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDelete = async (c) => {
    try {
      await api.del(`/admin/categories/${c.id}`);
      addToast('Category deleted.');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <AdminShell>
      <h1 className="cbh-h1 mb-4">Categories</h1>
      <form onSubmit={handleAdd} className="cbh-surface mb-4 d-flex gap-2 align-items-end">
        <div className="flex-grow-1">
          <TextInput label="New category name" value={newName} onChange={(e) => setNewName(e.target.value)} required />
        </div>
        <Button type="submit" className="mb-3">
          Add
        </Button>
      </form>

      {loading ? (
        <SkeletonRow />
      ) : (
        cats.map((c, idx) => (
          <div key={c.id} className="cbh-surface mb-2 d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div className="flex-grow-1">
              {editingId === c.id ? (
                <div className="d-flex gap-2 align-items-center">
                  <input
                    type="text"
                    className="cbh-input"
                    style={{ minHeight: 38, maxWidth: 260 }}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    aria-label="Category name"
                  />
                  <Button size="sm" onClick={() => handleRename(c)}>
                    Save
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                    Cancel
                  </Button>
                </div>
              ) : (
                <>
                  <div className="fw-bold">{c.name}</div>
                  <div className="small cbh-muted">
                    Order: {c.sort_order} · {c.business_count} businesses · {c.is_active ? 'Active' : 'Inactive'}
                  </div>
                </>
              )}
            </div>
            <div className="d-flex flex-wrap gap-1">
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Move ${c.name} up`}
                disabled={idx === 0}
                onClick={() => handleMove(idx, -1)}
              >
                <i className="bi bi-arrow-up" aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Move ${c.name} down`}
                disabled={idx === cats.length - 1}
                onClick={() => handleMove(idx, 1)}
              >
                <i className="bi bi-arrow-down" aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditingId(c.id);
                  setEditName(c.name);
                }}
              >
                Rename
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleToggle(c)}>
                {c.is_active ? 'Deactivate' : 'Activate'}
              </Button>
              {c.business_count === 0 && (
                <Button variant="danger" size="sm" onClick={() => handleDelete(c)}>
                  Delete
                </Button>
              )}
            </div>
          </div>
        ))
      )}
    </AdminShell>
  );
}

export function AdminReviewsPage() {
  const { addToast } = useToast();
  const [status, setStatus] = useState('open');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, page: 1, per_page: 12 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/admin/review-reports?status=${status}&page=${page}`);
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status, page]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAction = async (url, msg) => {
    try {
      await api.post(url, {});
      addToast(msg);
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <AdminShell>
      <h1 className="cbh-h1 mb-4">Review moderation</h1>
      {/* INC-009: Open, Dismissed, Upheld tabs; Restore on upheld */}
      <div className="cbh-chips-row mb-4">
        {[
          { value: 'open', label: 'Open reports' },
          { value: 'dismissed', label: 'Dismissed' },
          { value: 'upheld', label: 'Upheld' },
        ].map((t) => (
          <CategoryChip
            key={t.value}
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
        <EmptyState icon="bi-flag" title="No reports in this queue" />
      ) : (
        <>
          {data.items.map((rep) => (
            <div key={rep.id} className="cbh-surface mb-3">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div>
                  <span className="cbh-eyebrow">{rep.reason}</span>
                  <div className="fw-bold">{rep.review?.business?.name}</div>
                  <div className="small cbh-muted">
                    Author: {rep.review?.author?.full_name} · Reported by: {rep.reporter?.full_name}
                  </div>
                </div>
                <StatusBadge status={rep.status} />
              </div>
              {rep.review?.comment && <p className="small mb-2">{rep.review.comment}</p>}
              {rep.details && <div className="small cbh-muted mb-3">Report note: {rep.details}</div>}
              <div className="d-flex gap-2">
                {rep.status === 'open' && (
                  <>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleAction(`/admin/review-reports/${rep.id}/dismiss`, 'Report dismissed.')}
                    >
                      Dismiss
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() =>
                        handleAction(`/admin/review-reports/${rep.id}/uphold`, 'Report upheld and review hidden.')
                      }
                    >
                      Uphold & hide review
                    </Button>
                  </>
                )}
                {rep.status === 'upheld' && rep.review?.status === 'hidden' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleAction(`/admin/reviews/${rep.review.id}/restore`, 'Review restored.')}
                  >
                    Restore review
                  </Button>
                )}
              </div>
            </div>
          ))}
          <Pagination page={data.page} perPage={data.per_page} total={data.total} onPageChange={setPage} />
        </>
      )}
    </AdminShell>
  );
}

export function AdminActivityPage() {
  const [entityType, setEntityType] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, page: 1, per_page: 25 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams({ page: String(page), per_page: '25' });
    if (entityType) qs.set('entity_type', entityType);
    if (actionFilter) qs.set('action', actionFilter);
    api
      .get(`/admin/activity?${qs.toString()}`)
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, [page, entityType, actionFilter]);

  return (
    <AdminShell>
      <h1 className="cbh-h1 mb-4">Activity log</h1>
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6">
          <SelectField
            label="Entity type"
            value={entityType}
            onChange={(e) => {
              setEntityType(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All entities</option>
            <option value="business">Business</option>
            <option value="user">User</option>
            <option value="category">Category</option>
            <option value="review">Review</option>
            <option value="report">Report</option>
          </SelectField>
        </div>
        <div className="col-12 col-sm-6">
          <SelectField
            label="Action"
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All actions</option>
            <option value="business.submitted">business.submitted</option>
            <option value="business.resubmitted">business.resubmitted</option>
            <option value="business.approved">business.approved</option>
            <option value="business.rejected">business.rejected</option>
            <option value="business.suspended">business.suspended</option>
            <option value="business.reinstated">business.reinstated</option>
            <option value="user.deactivated">user.deactivated</option>
            <option value="user.reactivated">user.reactivated</option>
            <option value="category.created">category.created</option>
            <option value="category.updated">category.updated</option>
            <option value="report.dismissed">report.dismissed</option>
            <option value="report.upheld">report.upheld</option>
            <option value="review.hidden">review.hidden</option>
            <option value="review.restored">review.restored</option>
          </SelectField>
        </div>
      </div>

      {loading ? (
        <SkeletonRow />
      ) : data.items.length === 0 ? (
        <EmptyState icon="bi-clock-history" title="No activity yet" />
      ) : (
        <>
          <div className="cbh-surface">
            {data.items.map((a) => (
              <div key={a.id} className="py-2 border-bottom small d-flex justify-content-between gap-2">
                <div>
                  <strong>{a.actor?.full_name || 'System'}</strong> · {a.action} ({a.entity_type} #{a.entity_id})
                </div>
                <span className="cbh-muted text-nowrap" title={a.created_at}>
                  {formatRelativeTime(a.created_at)}
                </span>
              </div>
            ))}
          </div>
          <Pagination page={data.page} perPage={data.per_page} total={data.total} onPageChange={setPage} />
        </>
      )}
    </AdminShell>
  );
}
