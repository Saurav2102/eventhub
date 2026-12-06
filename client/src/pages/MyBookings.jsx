import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { fmtDate, fmtTime, price } from '../utils.js';

export default function MyBookings() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const load = () => api.get('/bookings/mine').then((r) => setItems(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking? Your seats will be released.')) return;
    try { await api.put(`/bookings/${id}/cancel`); load(); } catch (e) { setError(errMsg(e)); }
  };

  return (
    <div>
      <h1>My bookings</h1>
      {error && <div className="alert">{error}</div>}
      {!items ? <p className="muted">Loading…</p> : items.length === 0 ? (
        <p className="muted">You haven’t booked anything yet. <Link to="/">Explore events</Link></p>
      ) : items.map((b) => {
        const upcoming = b.event && new Date(b.event.date) > new Date();
        return (
          <div className="card row" key={b._id}>
            <div>
              <h3>{b.event?.title || 'Event removed'}</h3>
              {b.event && <p className="muted small">{fmtDate(b.event.date)} · {fmtTime(b.event.date)} · {b.event.venue}, {b.event.city}</p>}
              <p className="small">{b.tickets} ticket(s) for {b.attendeeName} · {price(b.totalAmount)} · <code>{b.code}</code></p>
            </div>
            <div className="actions">
              <span className={`badge ${b.status}`}>{b.status}</span>
              {b.status === 'confirmed' && <Link className="btn ghost sm" to={`/tickets/${b._id}`}>View ticket</Link>}
              {b.status === 'confirmed' && upcoming && <button className="btn danger sm" onClick={() => cancel(b._id)}>Cancel</button>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
