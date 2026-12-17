import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { ExploreBusinessCard } from '../components/Cards';
import { ImageWithFallback } from '../components/Primitives';
import { EmptyState, ErrorState, SkeletonCard } from '../components/States';

export function LandingPage() {
  const [topRated, setTopRated] = useState([]);
  const [exploreItems, setExploreItems] = useState([]);
  const [exploreTotal, setExploreTotal] = useState(0);
  const [sort, setSort] = useState('rating');
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadInitial = async () => {
    setLoading(true);
    setError(null);
    try {
      const [topRes, expRes] = await Promise.all([
        api.get('/businesses?sort=rating&per_page=6'),
        api.get(`/businesses?sort=${sort}&per_page=6`),
      ]);
      setTopRated(topRes?.items || []);
      setExploreItems(expRes?.items || []);
      setExploreTotal(expRes?.total || 0);
      setActiveIndex(0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitial();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSortChange = async (nextSort) => {
    setSort(nextSort);
    try {
      const res = await api.get(`/businesses?sort=${nextSort}&per_page=6`);
      setExploreItems(res?.items || []);
      setExploreTotal(res?.total || 0);
    } catch (err) {
      setError(err.message);
    }
  };

  const prevSlide = () => {
    if (topRated.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + topRated.length) % topRated.length);
  };

  const nextSlide = () => {
    if (topRated.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % topRated.length);
  };

  const getVisibleSlides = () => {
    if (topRated.length === 0) return [];
    if (topRated.length === 1) return [{ biz: topRated[0], pos: 'active', idx: 0 }];
    if (topRated.length === 2) {
      const other = (activeIndex + 1) % 2;
      return [
        { biz: topRated[activeIndex], pos: 'active', idx: activeIndex },
        { biz: topRated[other], pos: 'side', idx: other },
      ];
    }
    const prevIdx = (activeIndex - 1 + topRated.length) % topRated.length;
    const nextIdx = (activeIndex + 1) % topRated.length;
    return [
      { biz: topRated[prevIdx], pos: 'side', idx: prevIdx },
      { biz: topRated[activeIndex], pos: 'active', idx: activeIndex },
      { biz: topRated[nextIdx], pos: 'side', idx: nextIdx },
    ];
  };

  const visibleSlides = getVisibleSlides();

  return (
    <div>
      {/* Hero Section: THE CAMPUS EDIT — Top Rated Businesses */}
      <section className="cbh-hero-sage" aria-label="Featured businesses">
        <div className="cbh-container">
          <div className="d-flex justify-content-between align-items-end gap-3 mb-2">
            <div>
              <h1 className="cbh-hero-title m-0" style={{ color: 'var(--mint-ink)' }}>
                Top Rated Businesses
              </h1>
            </div>

            {topRated.length > 1 && (
              <div className="d-flex align-items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  className="cbh-circle-arrow"
                  onClick={prevSlide}
                  aria-label="Previous featured business"
                >
                  <i className="bi bi-chevron-left" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="cbh-circle-arrow"
                  onClick={nextSlide}
                  aria-label="Next featured business"
                >
                  <i className="bi bi-chevron-right" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="row g-3 py-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="col-12 col-md-4">
                  <SkeletonCard />
                </div>
              ))}
            </div>
          ) : topRated.length === 0 ? (
            <div
              className="p-4 my-3 rounded-3"
              style={{ background: 'var(--panel)', border: '1px solid var(--line)', color: 'var(--ink)' }}
            >
              <EmptyState
                icon="bi-shop"
                title="No businesses listed yet"
                message="Be the first student entrepreneur on 4 Kilo to register your business."
                action={
                  <Link to="/register?role=owner" className="cbh-btn cbh-btn-primary">
                    Register your business
                  </Link>
                }
              />
            </div>
          ) : (
            <>
              <div className="cbh-carousel-track">
                {visibleSlides.map(({ biz, pos, idx }) => {
                  const isActive = pos === 'active';
                  return (
                    <article
                      key={`${biz.id}-${idx}`}
                      className={`cbh-hero-card ${isActive ? 'is-active' : 'is-side'}`}
                    >
                      <Link to={`/businesses/${biz.id}`} className="d-block text-decoration-none">
                        <div className="cbh-hero-card-img-wrap">
                          <ImageWithFallback
                            src={biz.cover_url}
                            alt={biz.name}
                            ratio="var(--ratio-card)"
                            icon="bi-shop"
                            className="h-100"
                          />
                          <span className="cbh-hero-card-badge">{biz.category?.name || 'Business'}</span>
                        </div>
                      </Link>
                      <div className="cbh-hero-card-body">
                        <div className="min-w-0">
                          <Link to={`/businesses/${biz.id}`} className="cbh-hero-card-title d-block cbh-clamp-1">
                            {biz.name}
                          </Link>
                          <div className="cbh-hero-card-meta small d-flex align-items-center gap-1 mb-1">
                            {biz.rating_avg !== null && biz.rating_avg !== undefined ? (
                              <>
                                <i className="bi bi-star-fill" style={{ color: 'var(--gold)' }} aria-hidden="true" />
                                <span className="fw-bold">{biz.rating_avg.toFixed(1)}</span>
                                <span className="opacity-75">({biz.rating_count} reviews)</span>
                              </>
                            ) : (
                              <span className="opacity-75">New on campus</span>
                            )}
                          </div>
                          <p className="cbh-hero-card-desc small m-0 cbh-clamp-1 opacity-75">
                            {biz.short_description}
                          </p>
                        </div>

                        <Link
                          to={`/businesses/${biz.id}`}
                          className="cbh-hero-card-arrow"
                          aria-label={`View ${biz.name}`}
                        >
                          <i className={`bi ${isActive ? 'bi-arrow-up-right' : 'bi-arrow-right'}`} aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>

              {topRated.length > 1 && (
                <div className="cbh-carousel-dots" role="tablist" aria-label="Featured business slides">
                  {topRated.map((biz, idx) => (
                    <button
                      key={biz.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeIndex}
                      aria-label={`Show ${biz.name}`}
                      className={`cbh-carousel-dot ${idx === activeIndex ? 'is-active' : ''}`}
                      onClick={() => setActiveIndex(idx)}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Explore Businesses Section */}
      <section className="cbh-section">
        <div className="cbh-container">
          <div className="cbh-explore-header">
            <div>
              <h2 className="cbh-h1 m-0">Explore Businesses</h2>
              <div className="cbh-muted small mt-1">
                {exploreTotal} {exploreTotal === 1 ? 'business' : 'businesses'} to discover
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <label htmlFor="landing-sort-select" className="small cbh-muted text-nowrap">
                Sort by
              </label>
              <select
                id="landing-sort-select"
                className="cbh-select"
                style={{ width: 'auto', minWidth: 165 }}
                value={sort}
                onChange={(e) => handleSortChange(e.target.value)}
              >
                <option value="rating">Highest rated</option>
                <option value="newest">Newly approved</option>
                <option value="name">Name: A–Z</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="row g-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="col-12">
                  <SkeletonCard />
                </div>
              ))}
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={loadInitial} />
          ) : exploreItems.length === 0 ? (
            <EmptyState
              icon="bi-shop"
              title="No businesses to explore yet"
              message="Check back soon or register your student business on AAU 4 Kilo."
            />
          ) : (
            <div>
              {exploreItems.map((biz) => (
                <ExploreBusinessCard key={biz.id} business={biz} />
              ))}
              <div className="text-center mt-4">
                <Link to="/businesses" className="cbh-btn cbh-btn-secondary">
                  <span>Browse all businesses</span>
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
