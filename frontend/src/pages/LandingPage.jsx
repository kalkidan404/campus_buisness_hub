import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { BusinessCard } from '../components/Cards';
import { SearchField } from '../components/SearchField';
import { EmptyState, ErrorState, SkeletonCard } from '../components/States';

const CATEGORY_ICONS = {
  'Food and beverages': 'bi-cup-hot',
  'Clothing and fashion': 'bi-bag',
  'Beauty services': 'bi-scissors',
  'Tutoring and academic support': 'bi-book',
  'Digital services': 'bi-laptop',
  Other: 'bi-grid',
};

export function LandingPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [newest, setNewest] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, topRes, newRes] = await Promise.all([
        api.get('/categories'),
        api.get('/businesses?sort=rating&per_page=8'),
        api.get('/businesses?sort=newest&per_page=4'),
      ]);
      setCategories(cats || []);
      setTopRated(topRes?.items || []);
      setNewest(newRes?.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSearch = (val) => {
    const trimmed = val.trim();
    navigate(trimmed ? `/businesses?q=${encodeURIComponent(trimmed)}` : '/businesses');
  };

  return (
    <div>
      <section className="cbh-section">
        <div className="cbh-container">
          <div className="cbh-hero-banner">
            <div className="cbh-eyebrow mb-2">AAU 4 Kilo</div>
            <h1 className="cbh-hero-title mb-3 cbh-measure">
              Every student business on campus, in one place.
            </h1>
            <p className="cbh-hero-sub mb-4 cbh-measure" style={{ fontSize: 'var(--fs-md)' }}>
              Discover food, tutoring, design, tailoring, and everyday services run by Addis Ababa University students around 4 Kilo.
            </p>
            <div className="d-flex flex-column flex-sm-row align-items-stretch align-items-sm-center gap-3" style={{ maxWidth: 680 }}>
              <div className="flex-grow-1">
                <SearchField value={query} onChange={setQuery} onSubmit={handleSearch} large />
              </div>
              <Link to="/businesses" className="cbh-btn cbh-btn-primary cbh-btn-lg">
                Browse businesses
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-5">
        <div className="cbh-container">
          <h2 className="cbh-h2 mb-4">Browse by category</h2>
          <div className="row g-3">
            {categories.map((cat) => (
              <div key={cat.id} className="col-6 col-md-4">
                <Link to={`/businesses?category_id=${cat.id}`} className="cbh-category-tile">
                  <i
                    className={`bi ${CATEGORY_ICONS[cat.name] || 'bi-grid'} cbh-muted`}
                    style={{ fontSize: 22 }}
                    aria-hidden="true"
                  />
                  <span className="fw-medium">{cat.name}</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cbh-section">
        <div className="cbh-container">
          <div className="d-flex justify-content-between align-items-baseline mb-4">
            <h2 className="cbh-h2 m-0">Top rated</h2>
            <Link to="/businesses?sort=rating" className="small fw-medium">
              View all
            </Link>
          </div>
          {loading ? (
            <div className="row g-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="col-12 col-sm-6 col-lg-3">
                  <SkeletonCard />
                </div>
              ))}
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={loadData} />
          ) : topRated.length === 0 ? (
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
          ) : (
            <div className="row g-4">
              {topRated.map((biz) => (
                <div key={biz.id} className="col-12 col-sm-6 col-lg-3">
                  <BusinessCard business={biz} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {!loading && newest.length > 0 && (
        <section className="pb-5">
          <div className="cbh-container">
            <div className="d-flex justify-content-between align-items-baseline mb-4">
              <h2 className="cbh-h2 m-0">Newly approved</h2>
              <Link to="/businesses?sort=newest" className="small fw-medium">
                View all
              </Link>
            </div>
            <div className="row g-4">
              {newest.map((biz) => (
                <div key={biz.id} className="col-12 col-sm-6 col-lg-3">
                  <BusinessCard business={biz} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="cbh-section">
        <div className="cbh-container">
          <h2 className="cbh-h2 mb-4">How it works</h2>
          <div className="row g-4">
            {[
              { num: '01', title: 'Browse', body: 'Search by category, rating, or keyword across verified campus ventures.' },
              { num: '02', title: 'Book or contact', body: 'Call or message on Telegram directly, or send a booking request for services.' },
              { num: '03', title: 'Review', body: 'Share honest ratings and feedback to help fellow students choose.' },
            ].map((step) => (
              <div key={step.num} className="col-12 col-md-4">
                <div className="cbh-surface h-100">
                  <div className="cbh-display cbh-muted mb-2" style={{ fontSize: 'var(--fs-2xl)' }}>
                    {step.num}
                  </div>
                  <h3 className="cbh-h3 mb-2">{step.title}</h3>
                  <p className="cbh-muted m-0">{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-5">
        <div className="cbh-container">
          <div className="cbh-inverse-band d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-4">
            <div>
              <div className="cbh-eyebrow mb-1">For student entrepreneurs</div>
              <h2 className="cbh-h2 m-0">Run a business on campus? List it.</h2>
            </div>
            <Link to="/register?role=owner" className="cbh-btn cbh-btn-primary cbh-btn-lg">
              Register as owner
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
