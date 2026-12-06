import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { fmtDate, fmtTime, price } from '../utils.js';

export default function Ticket() {
  const { id } = useParams();
  const [b, setB] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get(`/bookings/${id}`).then((r) => setB(r.data)).catch((e) => setError(errMsg(e))); }, [id]);

  if (error) return <div className="alert">{error}</div>;
  if (!b) return <p className="muted">Loading…</p>;
  const ev = b.event;

  return (
    <div>
      <div className="no-print">
        <h1>{b.status === 'confirmed' ? 'You’re going!' : 'Booking cancelled'}</h1>
        <p className="muted">Show this ticket at the entrance.</p>
      </div>
      <div className={`stub ${b.status}`}>
        <div className="stub-main">
          <p className="muted small">{ev.category} · hosted by {ev.organizer?.name}</p>
          <h2>{ev.title}</h2>
          <p>{fmtDate(ev.date)} at {fmtTime(ev.date)}</p>
          <p>{ev.venue}, {ev.city}</p>
          <p className="small muted">Attendee</p><strong>{b.attendeeName}</strong>
        </div>
        <div className="stub-side">
          <p className="muted small">Admit</p><strong className="big">{b.tickets}</strong>
          <p className="muted small">Paid</p><strong>{price(b.totalAmount)}</strong>
          <p className="muted small">Booking code</p><code className="code">{b.code}</code>
        </div>
      </div>
      <div className="actions no-print">
        <button className="btn" onClick={() => window.print()}>Print ticket</button>
        <Link className="btn ghost" to="/bookings">All bookings</Link>
      </div>
    </div>
  );
}
