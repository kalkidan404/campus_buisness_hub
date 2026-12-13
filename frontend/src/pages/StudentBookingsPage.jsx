import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { BookingRow } from '../components/BookingRow';
import { ConfirmDialog } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import { CategoryChip } from '../components/SearchField';
import { EmptyState, ErrorState, SkeletonRow } from '../components/States';
import { useToast } from '../context/ToastContext';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'declined', label: 'Declined' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function StudentBookingsPage() {
  const { addToast } = useToast();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, page: 1, per_page: 12 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ page: String(page), per_page: '12' });
      if (status) qs.set('status', status);
      const res = await api.get(`/bookings?${qs.toString()}`);
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, [status, page]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.post(`/bookings/${cancelTarget.id}/cancel`, {});
      addToast('Booking request cancelled.');
      setCancelTarget(null);
      loadBookings();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="cbh-container-narrow py-5">
      <h1 className="cbh-h1 mb-4">My bookings</h1>

      <div className="cbh-chips-row mb-4" role="group" aria-label="Filter bookings by status">
        {STATUS_TABS.map((t) => (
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
        <>
          <SkeletonRow />
          <SkeletonRow />
        </>
      ) : error ? (
        <ErrorState message={error} onRetry={loadBookings} />
      ) : data.items.length === 0 ? (
        <EmptyState
          icon="bi-calendar3"
          title="No bookings yet."
          message="Browse campus services to request a booking."
          action={
            <Link to="/businesses" className="cbh-btn cbh-btn-primary">
              Browse services
            </Link>
          }
        />
      ) : (
        <>
          {data.items.map((b) => (
            <BookingRow key={b.id} booking={b} variant="student" onCancel={setCancelTarget} />
          ))}
          <Pagination page={data.page} perPage={data.per_page} total={data.total} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel booking request?"
        message="This will withdraw your pending request from the business owner."
        confirmLabel="Cancel request"
        destructive
        loading={cancelling}
      />
    </div>
  );
}
