import { Link } from 'react-router-dom';
import { fmtDate, fmtTime, hue, price } from '../utils.js';

export default function EventCard({ ev }) {
  const left = ev.capacity - ev.booked;
  const art = ev.image ? { backgroundImage: `url(${ev.image})` } : { background: `linear-gradient(135deg, hsl(${hue(ev.category)} 80% 55%), hsl(${hue(ev.category) + 50} 70% 30%))` };
  return (
    <Link to={`/events/${ev._id}`} className="ev-card">
      <div className="ev-art" style={art}><span className="chip">{ev.category}</span></div>
      <div className="ev-body">
        <h3>{ev.title}</h3>
        <p className="muted small">{fmtDate(ev.date)} · {fmtTime(ev.date)}</p>
        <p className="muted small">{ev.venue}, {ev.city}</p>
        <div className="between">
          <strong>{price(ev.price)}</strong>
          <span className={`small ${left <= 10 ? 'hot' : 'muted'}`}>{left <= 0 ? 'Sold out' : `${left} left`}</span>
        </div>
      </div>
    </Link>
  );
}
