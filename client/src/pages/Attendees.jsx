import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { fmtDate, price } from '../utils.js';

export default function Attendees() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get(`/events/${id}/attendees`).then((r) => setData(r.data)).catch((e) => setError(errMsg(e))); }, [id]);

  if (error) return <div className="alert">{error}</div>;
  if (!data) return <p className="muted">Loading…</p>;
  const confirmed = data.bookings.filter((b) => b.status === 'confirmed');

  return (
    <div>
      <p><Link to="/dashboard">← Back to dashboard</Link></p>
      <h1>{data.event.title}</h1>
      <p className="muted">{confirmed.reduce((s, b) => s + b.tickets, 0)} of {data.event.capacity} seats booked · {fmtDate(data.event.date)}</p>
      <div className="card">
        {data.bookings.length === 0 ? <p className="muted">No bookings yet.</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Attendee</th><th>Account</th><th>Tickets</th><th>Paid</th><th>Code</th><th>Status</th></tr></thead>
              <tbody>
                {data.bookings.map((b) => (
                  <tr key={b._id}>
                    <td>{b.attendeeName}</td><td className="muted">{b.user?.email}</td><td>{b.tickets}</td><td>{price(b.totalAmount)}</td><td><code>{b.code}</code></td>
                    <td><span className={`badge ${b.status}`}>{b.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
