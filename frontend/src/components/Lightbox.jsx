import { useEffect } from 'react';
import { IconButton } from './Primitives';

export function Lightbox({ images, index, onClose, onChange }) {
  useEffect(() => {
    if (index === null || index === undefined) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChange((index + 1) % images.length);
      if (e.key === 'ArrowLeft') onChange((index - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, images.length, onClose, onChange]);

  if (index === null || index === undefined || !images?.length) return null;
  const current = images[index];

  return (
    <div
      className="cbh-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Image gallery viewer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="d-flex justify-content-between align-items-center w-100 mb-3" style={{ maxWidth: 960 }}>
        <span className="small" style={{ color: 'var(--color-on-danger)' }}>
          {index + 1} / {images.length}
        </span>
        <IconButton label="Close gallery" onClick={onClose} style={{ color: 'var(--color-on-danger)' }}>
          <i className="bi bi-x-lg" aria-hidden="true" />
        </IconButton>
      </div>
      <div className="d-flex align-items-center justify-content-center gap-3 w-100" style={{ maxWidth: 960 }}>
        {images.length > 1 && (
          <IconButton
            label="Previous image"
            onClick={() => onChange((index - 1 + images.length) % images.length)}
            style={{ color: 'var(--color-on-danger)' }}
          >
            <i className="bi bi-chevron-left" style={{ fontSize: 24 }} aria-hidden="true" />
          </IconButton>
        )}
        <img src={current.urls?.full || current.urls?.card} alt={current.alt_text || 'Gallery image'} />
        {images.length > 1 && (
          <IconButton
            label="Next image"
            onClick={() => onChange((index + 1) % images.length)}
            style={{ color: 'var(--color-on-danger)' }}
          >
            <i className="bi bi-chevron-right" style={{ fontSize: 24 }} aria-hidden="true" />
          </IconButton>
        )}
      </div>
      {current.alt_text && (
        <div className="small mt-2" style={{ color: 'var(--color-on-danger)' }}>
          {current.alt_text}
        </div>
      )}
    </div>
  );
}
