import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { fmtDate, fmtTime, hue, price } from '../utils.js';

export default function EventDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [ev, setEv] = useState(null);
  const [saved, setSaved] = useState(false);
  const [tickets, setTickets] = useState(1);
  const [name, setName] = useState(user?.name || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api.get(`/events/${id}`).then((r) => setEv(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, [id]); // eslint-disable-line
  useEffect(() => {
    if (user?.role === 'user') api.get('/events/saved/list').then((r) => setSaved(r.data.some((e) => e._id === id))).catch(() => {});
    if (user) setName(user.name);
  }, [user, id]);

  if (error && !ev) return <div className="alert">{error}</div>;
  if (!ev) return <p className="muted">Loading…</p>;

  const left = ev.capacity - ev.booked;
  const closed = ev.status === 'cancelled' || new Date(ev.date) < new Date();
  const art = ev.image ? { backgroundImage: `url(${ev.image})` } : { background: `linear-gradient(135deg, hsl(${hue(ev.category)} 80% 55%), hsl(${hue(ev.category) + 50} 70% 30%))` };

  const book = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError('Enter the attendee name');
    if (!(tickets >= 1 && tickets <= Math.min(10, left))) return setError(`Choose between 1 and ${Math.min(10, left)} tickets`);
    setBusy(true);
    try {
      const { data } = await api.post('/bookings', { eventId: id, tickets, attendeeName: name });
      nav(`/tickets/${data._id}`);
    } catch (err) { setError(errMsg(err)); load(); } finally { setBusy(false); }
  };

  const toggleSave = async () => { try { const { data } = await api.post(`/events/${id}/save`); setSaved(data.saved); } catch (err) { setError(errMsg(err)); } };

  return (
    <div className="detail">
      <div className="detail-art" style={art}><span className="chip">{ev.category}</span></div>
      <div className="detail-grid">
        <div>
          <h1>{ev.title}</h1>
          <p className="muted">{fmtDate(ev.date)} at {fmtTime(ev.date)}</p>
          <p className="muted">{ev.venue}, {ev.city} · Hosted by {ev.organizer?.name}</p>
          <p className="desc">{ev.description}</p>
        </div>
        <aside className="card ticket-box">
          <h3>{price(ev.price)} <span className="muted small">per ticket</span></h3>
          {ev.status === 'cancelled' && <div className="alert">This event has been cancelled.</div>}
          {error && <div className="alert">{error}</div>}
          {closed ? <p className="muted">Booking is closed.</p> : left <= 0 ? <p className="hot"><strong>Sold out</strong></p> : !user ? (
            <p><Link className="btn" to="/login">Log in to book</Link></p>
          ) : user.role !== 'user' ? (
            <p className="muted small">Organizer accounts can’t book tickets. Use an attendee account.</p>
          ) : (
            <form onSubmit={book} noValidate>
              <label>Attendee name<input value={name} onChange={(e) => setName(e.target.value)} /></label>
              <label>Tickets ({left} left)<input type="number" min="1" max={Math.min(10, left)} value={tickets} onChange={(e) => setTickets(Number(e.target.value))} /></label>
              <p className="between"><span className="muted">Total</span><strong>{price(ev.price * tickets)}</strong></p>
              <button className="btn block" disabled={busy}>{busy ? 'Booking…' : 'Book tickets'}</button>
              <button type="button" className="btn ghost block" onClick={toggleSave}>{saved ? 'Remove from saved' : 'Save for later'}</button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
