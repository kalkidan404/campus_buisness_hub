import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { BookingRow } from '../components/BookingRow';
import {
  FileUpload,
  SegmentedControl,
  SwitchField,
  TextArea,
  TextInput,
} from '../components/FormControls';
import { ConfirmDialog, Modal } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import { Button, ImageWithFallback, Price, StatusBadge } from '../components/Primitives';
import { CategoryChip } from '../components/SearchField';
import { EmptyState, ErrorState, SkeletonRow } from '../components/States';
import { useToast } from '../context/ToastContext';
import { OwnerShell } from './OwnerDashboardPage';

export function OwnerListingsPage() {
  const { addToast } = useToast();
  const [biz, setBiz] = useState(null);
  const [items, setItems] = useState([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [archiveTarget, setArchiveTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const b = await api.get('/owner/business');
      setBiz(b);
      const qs = typeFilter ? `?type=${typeFilter}` : '';
      const lst = await api.get(`/owner/listings${qs}`);
      setItems(lst || []);
    } catch {
      setBiz(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [typeFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleAvailability = async (lst) => {
    const next = lst.availability_status === 'available' ? 'unavailable' : 'available';
    try {
      await api.patch(`/owner/listings/${lst.id}/availability`, { availability_status: next });
      addToast(`Marked ${next}.`);
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleArchive = async () => {
    try {
      await api.del(`/owner/listings/${archiveTarget.id}`);
      setArchiveTarget(null);
      addToast('Listing archived.');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <OwnerShell>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <h1 className="cbh-h1 m-0">Listings</h1>
        {biz?.status === 'approved' && (
          <Link to="/owner/listings/new" className="cbh-btn cbh-btn-primary">
            Add listing
          </Link>
        )}
      </div>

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
          {biz.status !== 'approved' && (
            <div className="cbh-surface mb-4 small cbh-muted">
              You can add listings once your business is approved.
            </div>
          )}
          <div className="cbh-chips-row mb-4">
            <CategoryChip label="All" selected={!typeFilter} onClick={() => setTypeFilter('')} />
            <CategoryChip label="Services" selected={typeFilter === 'service'} onClick={() => setTypeFilter('service')} />
            <CategoryChip label="Products" selected={typeFilter === 'product'} onClick={() => setTypeFilter('product')} />
          </div>

          {items.length === 0 ? (
            <EmptyState
              icon="bi-box-seam"
              title="No listings yet"
              message="Add products or services so students can discover and book them."
            />
          ) : (
            items.map((lst) => (
              <div key={lst.id} className="cbh-surface mb-3 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                <div className="d-flex align-items-center gap-3">
                  <div style={{ width: 64, flexShrink: 0 }}>
                    <ImageWithFallback urls={lst.images?.[0]?.urls} alt={lst.name} ratio="1 / 1" icon="bi-box-seam" />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <span className="cbh-eyebrow">{lst.listing_type}</span>
                      <StatusBadge status={lst.availability_status} />
                      {lst.accepts_bookings && <span className="cbh-badge cbh-badge-neutral">Bookable</span>}
                    </div>
                    <div className="fw-bold">{lst.name}</div>
                    <Price price={lst.price} priceNote={lst.price_note} />
                  </div>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  <Button variant="ghost" size="sm" onClick={() => toggleAvailability(lst)}>
                    {lst.availability_status === 'available' ? 'Mark unavailable' : 'Mark available'}
                  </Button>
                  <Link to={`/owner/listings/${lst.id}`} className="cbh-btn cbh-btn-secondary cbh-btn-sm">
                    Edit
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => setArchiveTarget(lst)}>
                    Archive
                  </Button>
                </div>
              </div>
            ))
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleArchive}
        title="Archive listing?"
        message="Archived listings are hidden from your public profile, while past bookings remain intact."
        confirmLabel="Archive"
        destructive
      />
    </OwnerShell>
  );
}

export function OwnerListingFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [listingType, setListingType] = useState('product');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [priceNote, setPriceNote] = useState('');
  const [acceptsBookings, setAcceptsBookings] = useState(false);
  const [images, setImages] = useState([]);
  const [fields, setFields] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    // INC-018: load from GET /owner/listings?include_archived=true
    api.get('/owner/listings?include_archived=true').then((list) => {
      const found = (list || []).find((x) => String(x.id) === String(id));
      if (found) {
        setListingType(found.listing_type);
        setName(found.name || '');
        setDescription(found.description || '');
        setPrice(found.price !== null && found.price !== undefined ? String(found.price) : '');
        setPriceNote(found.price_note || '');
        setAcceptsBookings(Boolean(found.accepts_bookings));
        setImages(found.images || []);
      }
    });
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFields({});
    setSaving(true);
    try {
      const payload = {
        name,
        description: description || null,
        price: price !== '' ? Number(price) : null,
        price_note: priceNote || null,
        accepts_bookings: listingType === 'service' ? acceptsBookings : false,
      };
      if (!isEdit) {
        payload.listing_type = listingType;
        const created = await api.post('/owner/listings', payload);
        addToast('Listing created.');
        navigate(`/owner/listings/${created.id}`);
      } else {
        await api.patch(`/owner/listings/${id}`, payload);
        addToast('Listing updated.');
        navigate('/owner/listings');
      }
    } catch (err) {
      if (err.fields) setFields(err.fields);
      else addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (file) => {
    const fd = new FormData();
    fd.append('file', file);
    try {
      const img = await api.upload('POST', `/owner/listings/${id}/images`, fd);
      setImages((prev) => [...prev, img]);
      addToast('Image added.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleImageDelete = async (imgId) => {
    try {
      await api.del(`/owner/listings/${id}/images/${imgId}`);
      setImages((prev) => prev.filter((x) => x.id !== imgId));
      addToast('Image removed.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <OwnerShell>
      <div className="mb-3 small">
        <Link to="/owner/listings">
          <i className="bi bi-arrow-left me-1" aria-hidden="true" /> Back to listings
        </Link>
      </div>
      <h1 className="cbh-h1 mb-4">{isEdit ? 'Edit listing' : 'New listing'}</h1>

      <div style={{ maxWidth: 640 }}>
        <form onSubmit={handleSubmit} className="cbh-surface mb-4">
          {!isEdit && (
            <SegmentedControl
              label="Type"
              value={listingType}
              onChange={(val) => {
                setListingType(val);
                if (val === 'product') setAcceptsBookings(false);
              }}
              options={[
                { value: 'product', label: 'Product' },
                { value: 'service', label: 'Service' },
              ]}
            />
          )}
          <TextInput label="Name" value={name} onChange={(e) => setName(e.target.value)} error={fields.name} required />
          <TextArea
            label="Description (optional)"
            value={description}
            maxLength={1000}
            onChange={(e) => setDescription(e.target.value)}
            error={fields.description}
          />
          <div className="row g-3">
            <div className="col-12 col-sm-6">
              <TextInput
                label="Price in ETB (optional)"
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                helper="Leave blank for 'Contact for price'"
                error={fields.price}
              />
            </div>
            <div className="col-12 col-sm-6">
              <TextInput
                label="Price note (optional)"
                value={priceNote}
                onChange={(e) => setPriceNote(e.target.value)}
                helper="e.g., per hour, starting from"
                error={fields.price_note}
              />
            </div>
          </div>

          {listingType === 'service' && (
            <SwitchField
              label="Accept booking requests from students"
              checked={acceptsBookings}
              onChange={setAcceptsBookings}
            />
          )}

          <Button type="submit" loading={saving}>
            {isEdit ? 'Save changes' : 'Create listing'}
          </Button>
        </form>

        {isEdit && (
          <div className="cbh-surface">
            <h2 className="cbh-h3 mb-3">Images ({images.length}/5)</h2>
            {images.length < 5 && <FileUpload label="Add photo" onFileSelect={handleImageUpload} />}
            <div className="row g-3 mt-1">
              {images.map((img) => (
                <div key={img.id} className="col-6 col-sm-4">
                  <ImageWithFallback urls={img.urls} alt={img.alt_text || name} ratio="1 / 1" />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-100 mt-1"
                    onClick={() => handleImageDelete(img.id)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </OwnerShell>
  );
}

export function OwnerBookingsPage() {
  const { addToast } = useToast();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, page: 1, per_page: 12 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [declineTarget, setDeclineTarget] = useState(null);
  const [declineReason, setDeclineReason] = useState('');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ page: String(page), per_page: '12' });
      if (status) qs.set('status', status);
      const res = await api.get(`/owner/bookings?${qs.toString()}`);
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
      <h1 className="cbh-h1 mb-4">Booking requests</h1>
      <div className="cbh-chips-row mb-4">
        {[
          { value: '', label: 'All' },
          { value: 'pending', label: 'Pending' },
          { value: 'accepted', label: 'Accepted' },
          { value: 'declined', label: 'Declined' },
          { value: 'cancelled', label: 'Cancelled' },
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
        <EmptyState icon="bi-calendar-check" title="No booking requests" message="Requests from students will appear here." />
      ) : (
        <>
          {data.items.map((bk) => (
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
          ))}
          <Pagination page={data.page} perPage={data.per_page} total={data.total} onPageChange={setPage} />
        </>
      )}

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
    </OwnerShell>
  );
}
