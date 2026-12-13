import { Button } from './Primitives';

export function Pagination({ page, perPage, total, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil((total || 0) / (perPage || 12)));
  if (totalPages <= 1) return null;

  const go = (p) => {
    if (p < 1 || p > totalPages || p === page) return;
    onPageChange(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav aria-label="Pagination" className="d-flex justify-content-center align-items-center gap-2 mt-5">
      <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => go(page - 1)}>
        <i className="bi bi-chevron-left" aria-hidden="true" /> Prev
      </Button>
      <span className="small cbh-muted px-2">
        Page {page} of {totalPages}
      </span>
      <Button variant="ghost" size="sm" disabled={page >= totalPages} onClick={() => go(page + 1)}>
        Next <i className="bi bi-chevron-right" aria-hidden="true" />
      </Button>
    </nav>
  );
}
