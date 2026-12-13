import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { Pagination } from '../components/Pagination';
import { Button } from '../components/Primitives';
import { EmptyState, ErrorState, SkeletonRow } from '../components/States';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatRelativeTime } from '../utils/format';

export function NotificationsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, page: 1, per_page: 12, unread_count: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/notifications?page=${page}&per_page=12`);
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleMarkAll = async () => {
    try {
      await api.post('/notifications/read-all', {});
      window.dispatchEvent(new Event('cbh:notifications-updated'));
      load();
      addToast('All notifications marked read.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleClick = async (n) => {
    if (!n.is_read) {
      try {
        await api.post(`/notifications/${n.id}/read`, {});
        window.dispatchEvent(new Event('cbh:notifications-updated'));
      } catch {
        // ignore
      }
    }
    // INC-019 click targets
    if (n.related_type === 'booking') {
      navigate(user?.role === 'owner' ? '/owner/bookings' : '/my/bookings');
    } else if (n.related_type === 'business') {
      navigate('/owner');
    } else {
      load();
    }
  };

  return (
    <div className="cbh-container-narrow py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="cbh-h1 m-0">Notifications</h1>
        {data.unread_count > 0 && (
          <Button variant="ghost" size="sm" onClick={handleMarkAll}>
            Mark all read
          </Button>
        )}
      </div>

      {loading ? (
        <>
          <SkeletonRow />
          <SkeletonRow />
        </>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : data.items.length === 0 ? (
        <EmptyState
          icon="bi-bell"
          title="No notifications"
          message="Updates about your bookings and business approvals will appear here."
        />
      ) : (
        <>
          {data.items.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => handleClick(n)}
              className="cbh-surface w-100 text-start mb-3 d-flex align-items-start gap-3"
              style={{ cursor: 'pointer' }}
            >
              <span
                className="rounded-circle flex-shrink-0 mt-2"
                style={{
                  width: 10,
                  height: 10,
                  backgroundColor: n.is_read ? 'transparent' : 'var(--color-primary)',
                }}
                aria-hidden="true"
              />
              <div className="flex-grow-1">
                <div className="d-flex justify-content-between gap-2">
                  <span className="fw-bold">{n.title}</span>
                  <span className="small cbh-muted">{formatRelativeTime(n.created_at)}</span>
                </div>
                <div className="small cbh-muted mt-1">{n.message}</div>
              </div>
            </button>
          ))}
          <Pagination page={data.page} perPage={data.per_page} total={data.total} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
