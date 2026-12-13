import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { FileUpload, SelectField, TextArea, TextInput } from '../components/FormControls';
import { Button, ImageWithFallback, StatusBadge } from '../components/Primitives';
import { SkeletonRow } from '../components/States';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { OwnerShell } from './OwnerDashboardPage';

export function OwnerBusinessPage() {
  const { addToast } = useToast();
  const { refreshUser } = useAuth();
  const [categories, setCategories] = useState([]);
  const [biz, setBiz] = useState(null);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [locationDesc, setLocationDesc] = useState('');
  const [openingHours, setOpeningHours] = useState('');
  const [phone, setPhone] = useState('');
  const [telegram, setTelegram] = useState('');
  const [logoFile, setLogoFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [fields, setFields] = useState({});
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const cats = await api.get('/categories');
      setCategories(cats || []);
      try {
        const b = await api.get('/owner/business');
        setBiz(b);
        setName(b.name || '');
        setCategoryId(String(b.category?.id || ''));
        setDescription(b.description || '');
        setLocationDesc(b.location_description || '');
        setOpeningHours(b.opening_hours || '');
        setPhone(b.contact_phone || '');
        setTelegram(b.contact_telegram || '');
      } catch (err) {
        if (err.status === 404) {
          setBiz(null);
          if (cats?.length) setCategoryId(String(cats[0].id));
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFields({});
    setSaving(true);
    try {
      if (!biz) {
        const fd = new FormData();
        fd.append('name', name);
        fd.append('category_id', categoryId);
        fd.append('description', description);
        fd.append('location_description', locationDesc);
        if (openingHours) fd.append('opening_hours', openingHours);
        if (phone) fd.append('contact_phone', phone);
        if (telegram) fd.append('contact_telegram', telegram);
        if (logoFile) fd.append('logo', logoFile);
        if (coverFile) fd.append('cover', coverFile);
        const created = await api.upload('POST', '/owner/business', fd);
        setBiz(created);
        await refreshUser();
        addToast('Business submitted for approval.');
      } else {
        const updated = await api.patch('/owner/business', {
          name,
          category_id: Number(categoryId),
          description,
          location_description: locationDesc,
          opening_hours: openingHours || null,
          contact_phone: phone || null,
          contact_telegram: telegram || null,
        });
        setBiz(updated);
        addToast('Business profile saved.');
      }
    } catch (err) {
      if (err.fields) setFields(err.fields);
      else addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResubmit = async () => {
    try {
      const updated = await api.post('/owner/business/resubmit', {});
      setBiz(updated);
      addToast('Business resubmitted for approval.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleLogoUpload = async (file) => {
    const fd = new FormData();
    fd.append('file', file);
    try {
      await api.upload('PUT', '/owner/business/logo', fd);
      addToast('Logo updated.');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleCoverUpload = async (file) => {
    const fd = new FormData();
    fd.append('file', file);
    try {
      await api.upload('PUT', '/owner/business/cover', fd);
      addToast('Cover updated.');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleGalleryAdd = async (file) => {
    const fd = new FormData();
    fd.append('file', file);
    try {
      await api.upload('POST', '/owner/business/images', fd);
      addToast('Gallery image added.');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleGalleryDelete = async (imgId) => {
    try {
      await api.del(`/owner/business/images/${imgId}`);
      addToast('Image removed.');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleGalleryMove = async (idx, dir) => {
    if (!biz?.gallery) return;
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= biz.gallery.length) return;
    const reordered = [...biz.gallery];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);
    try {
      const updatedImgs = await api.put('/owner/business/images/order', {
        image_ids: reordered.map((x) => x.id),
      });
      setBiz((prev) => ({ ...prev, gallery: updatedImgs }));
      addToast('Gallery order updated.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <OwnerShell>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="cbh-h1 m-0">{biz ? 'Business profile' : 'Register your business'}</h1>
        {biz && <StatusBadge status={biz.status} />}
      </div>

      {loading ? (
        <SkeletonRow />
      ) : (
        <div style={{ maxWidth: 680 }}>
          {biz?.status === 'rejected' && (
            <div className="cbh-surface mb-4">
              <div className="fw-bold mb-1" style={{ color: 'var(--color-danger-text)' }}>
                Submission rejected
              </div>
              <p className="small mb-3">{biz.status_reason}</p>
              <Button variant="primary" size="sm" onClick={handleResubmit}>
                Resubmit for approval
              </Button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="cbh-surface mb-4">
            <h2 className="cbh-h3 mb-3">Basics</h2>
            <TextInput
              label="Business name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={fields.name}
              required
            />
            <SelectField
              label="Category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              error={fields.category_id}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </SelectField>
            <TextArea
              label="Description"
              value={description}
              maxLength={1000}
              onChange={(e) => setDescription(e.target.value)}
              helper="20–1000 characters describing what you offer."
              error={fields.description}
              required
            />

            <h2 className="cbh-h3 mt-4 mb-3">Where and when</h2>
            <TextInput
              label="Campus location"
              value={locationDesc}
              onChange={(e) => setLocationDesc(e.target.value)}
              helper="e.g., Near Gate 2, or New Building ground floor"
              error={fields.location_description}
              required
            />
            <TextInput
              label="Opening hours (optional)"
              value={openingHours}
              onChange={(e) => setOpeningHours(e.target.value)}
              helper="e.g., Mon–Sat 8:00–18:00"
              error={fields.opening_hours}
            />

            <h2 className="cbh-h3 mt-4 mb-3">Contact</h2>
            <p className="small cbh-muted">Provide at least one contact method.</p>
            <TextInput
              label="Contact phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              error={fields.contact_phone}
            />
            <TextInput
              label="Telegram handle"
              value={telegram}
              onChange={(e) => setTelegram(e.target.value)}
              helper="Without @"
              error={fields.contact_telegram}
            />

            {!biz && (
              <>
                <h2 className="cbh-h3 mt-4 mb-3">Images (optional)</h2>
                <FileUpload label="Logo" onFileSelect={setLogoFile} />
                <FileUpload label="Cover photo" onFileSelect={setCoverFile} />
              </>
            )}

            <Button type="submit" loading={saving} className="mt-2">
              {biz ? 'Save changes' : 'Submit for approval'}
            </Button>
          </form>

          {biz && (
            <div className="cbh-surface">
              <h2 className="cbh-h3 mb-3">Images & gallery</h2>
              <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6">
                  <FileUpload label="Update logo" onFileSelect={handleLogoUpload} />
                </div>
                <div className="col-12 col-sm-6">
                  <FileUpload label="Update cover photo" onFileSelect={handleCoverUpload} />
                </div>
              </div>

              <h3 className="cbh-h4 mb-2">Gallery ({biz.gallery?.length || 0}/8)</h3>
              {biz.gallery?.length < 8 && (
                <FileUpload label="Add gallery photo" onFileSelect={handleGalleryAdd} />
              )}
              <div className="row g-3 mt-1">
                {biz.gallery?.map((img, idx) => (
                  <div key={img.id} className="col-6 col-sm-4">
                    <ImageWithFallback urls={img.urls} alt={img.alt_text || biz.name} ratio="4 / 3" />
                    <div className="d-flex gap-1 mt-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`Move image ${idx + 1} left`}
                        disabled={idx === 0}
                        onClick={() => handleGalleryMove(idx, -1)}
                      >
                        <i className="bi bi-arrow-left" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`Move image ${idx + 1} right`}
                        disabled={idx === biz.gallery.length - 1}
                        onClick={() => handleGalleryMove(idx, 1)}
                      >
                        <i className="bi bi-arrow-right" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="flex-grow-1"
                        onClick={() => handleGalleryDelete(img.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </OwnerShell>
  );
}
