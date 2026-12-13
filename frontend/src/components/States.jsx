import { Button } from './Primitives';

export function EmptyState({ icon = 'bi-inbox', title, message, action }) {
  return (
    <div className="cbh-surface text-center py-5 px-3">
      <div className="cbh-empty-orb">
        <i className={`bi ${icon}`} style={{ fontSize: 34 }} aria-hidden="true" />
      </div>
      <h3 className="cbh-h3 mb-2">{title}</h3>
      {message && <p className="cbh-muted mb-4 mx-auto cbh-measure">{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong while loading this data.', onRetry }) {
  return (
    <div className="cbh-surface text-center py-5 px-3" role="alert">
      <i className="bi bi-exclamation-triangle cbh-muted d-block mb-3" style={{ fontSize: 44 }} aria-hidden="true" />
      <h3 className="cbh-h3 mb-2">Unable to load</h3>
      <p className="cbh-muted mb-4">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="cbh-card p-3">
      <div className="cbh-skeleton mb-3" style={{ aspectRatio: '4 / 3', width: '100%' }} />
      <div className="cbh-skeleton mb-2" style={{ height: 14, width: '40%' }} />
      <div className="cbh-skeleton mb-2" style={{ height: 22, width: '75%' }} />
      <div className="cbh-skeleton" style={{ height: 14, width: '90%' }} />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="cbh-surface mb-3">
      <div className="cbh-skeleton mb-2" style={{ height: 18, width: '50%' }} />
      <div className="cbh-skeleton" style={{ height: 14, width: '80%' }} />
    </div>
  );
}
