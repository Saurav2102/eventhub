import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';
import EventCard from '../components/EventCard.jsx';
import { CATEGORIES } from '../utils.js';

export default function Events() {
  const [filters, setFilters] = useState({ q: '', category: '', city: '', from: '', to: '', price: '', sort: 'date' });
  const [page, setPage] = useState(1);
  const [res, setRes] = useState({ items: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    const t = setTimeout(() => {
      api.get('/events', { params: { ...params, page } })
        .then((r) => { setRes(r.data); setError(''); })
        .catch((e) => setError(errMsg(e)))
        .finally(() => setLoading(false));
    }, 250); // small debounce while typing
    return () => clearTimeout(t);
  }, [filters, page]);

  const set = (k) => (e) => { setFilters({ ...filters, [k]: e.target.value }); setPage(1); };
  const reset = () => { setFilters({ q: '', category: '', city: '', from: '', to: '', price: '', sort: 'date' }); setPage(1); };

  return (
    <div>
      <section className="hero">
        <h1>Find something worth showing up for.</h1>
        <p className="muted">Concerts, conferences, comedy nights and more. Book in under a minute.</p>
      </section>

      <div className="card filters">
        <label className="grow">Search<input value={filters.q} onChange={set('q')} placeholder="Event name or keyword" /></label>
        <label>Category<select value={filters.category} onChange={set('category')}><option value="">All</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>City<input value={filters.city} onChange={set('city')} /></label>
        <label>From<input type="date" value={filters.from} onChange={set('from')} /></label>
        <label>To<input type="date" value={filters.to} onChange={set('to')} /></label>
        <label>Price<select value={filters.price} onChange={set('price')}><option value="">Any</option><option value="free">Free</option><option value="paid">Paid</option></select></label>
        <label>Sort<select value={filters.sort} onChange={set('sort')}><option value="date">Soonest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="newest">Recently added</option></select></label>
        <button className="btn ghost" onClick={reset}>Clear</button>
      </div>

      {error && <div className="alert">{error}</div>}
      {loading ? <p className="muted">Loading events…</p> : res.items.length === 0 ? (
        <p className="muted center">No events match these filters. Try clearing them.</p>
      ) : (
        <div className="grid">{res.items.map((ev) => <EventCard key={ev._id} ev={ev} />)}</div>
      )}

      {res.pages > 1 && (
        <div className="pager">
          <button className="btn ghost sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="muted small">Page {page} of {res.pages}</span>
          <button className="btn ghost sm" disabled={page >= res.pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
