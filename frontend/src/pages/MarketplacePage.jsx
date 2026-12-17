import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { ExploreBusinessCard } from '../components/Cards';
import { Pagination } from '../components/Pagination';
import { Button } from '../components/Primitives';
import { CategoryChip, SearchField } from '../components/SearchField';
import { EmptyState, ErrorState, SkeletonCard } from '../components/States';
import { displayCategoryName } from '../utils/format';

export function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQ = searchParams.get('q') || '';
  const urlCat = searchParams.get('category_id') || '';
  const urlSort = searchParams.get('sort') || 'newest';
  const urlPage = Number(searchParams.get('page') || '1') || 1;

  const [qInput, setQInput] = useState(urlQ);
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({ items: [], total: 0, page: 1, per_page: 12 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setQInput(urlQ);
  }, [urlQ]);

  useEffect(() => {
    api.get('/categories').then((cats) => setCategories(cats || [])).catch(() => {});
  }, []);

  // Debounce search input 350ms
  useEffect(() => {
    const timer = setTimeout(() => {
      if (qInput !== urlQ) {
        const next = new URLSearchParams(searchParams);
        if (qInput.trim()) next.set('q', qInput.trim());
        else next.delete('q');
        next.set('page', '1');
        setSearchParams(next, { replace: true });
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [qInput]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadBusinesses = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (urlQ) qs.set('q', urlQ);
      if (urlCat) qs.set('category_id', urlCat);
      if (urlSort) qs.set('sort', urlSort);
      qs.set('page', String(urlPage));
      qs.set('per_page', '12');
      const res = await api.get(`/businesses?${qs.toString()}`);
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBusinesses();
  }, [urlQ, urlCat, urlSort, urlPage]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setQInput('');
    setSearchParams({});
  };

  return (
    <div className="cbh-container py-4 py-md-5">
      <div className="cbh-explore-header">
        <div>
          <h1 className="cbh-h1 m-0">Explore Businesses</h1>
          <div className="cbh-muted small mt-1">
            {data.total} {data.total === 1 ? 'approved business' : 'approved businesses'} to discover
          </div>
        </div>
        <div className="d-flex gap-2 align-items-center">
          <label htmlFor="sort-select" className="small cbh-muted text-nowrap">
            Sort by
          </label>
          <select
            id="sort-select"
            className="cbh-select"
            style={{ width: 'auto', minWidth: 165 }}
            value={urlSort}
            onChange={(e) => updateParam('sort', e.target.value)}
          >
            <option value="newest">Newly approved</option>
            <option value="rating">Highest rated</option>
            <option value="name">Name: A–Z</option>
          </select>
        </div>
      </div>

      <div className="mb-3" style={{ maxWidth: 560 }}>
        <SearchField
          value={qInput}
          onChange={setQInput}
          onSubmit={(val) => updateParam('q', val.trim())}
        />
      </div>

      <div className="cbh-chips-row mb-4" role="group" aria-label="Filter by category">
        <CategoryChip label="All" selected={!urlCat} onClick={() => updateParam('category_id', '')} />
        {categories.map((cat) => (
          <CategoryChip
            key={cat.id}
            label={displayCategoryName(cat.name)}
            selected={urlCat === String(cat.id)}
            onClick={() => updateParam('category_id', String(cat.id))}
          />
        ))}
      </div>

      {loading ? (
        <div className="row g-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="col-12">
              <SkeletonCard />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadBusinesses} />
      ) : data.items.length === 0 ? (
        <EmptyState
          icon="bi-search"
          title="No businesses match."
          message="Try clearing your search or choosing another category."
          action={
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <div>
            {data.items.map((biz) => (
              <ExploreBusinessCard key={biz.id} business={biz} />
            ))}
          </div>
          <Pagination
            page={data.page}
            perPage={data.per_page}
            total={data.total}
            onPageChange={(p) => updateParam('page', String(p))}
          />
        </>
      )}
    </div>
  );
}
