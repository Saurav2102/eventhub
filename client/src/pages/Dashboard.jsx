import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { errMsg } from '../api.js';
import { fmtDate, price } from '../utils.js';

export default function Dashboard() {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const load = () => api.get('/events/mine/list').then((r) => setEvents(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, []);

  const remove = async (ev) => {
    if (!window.confirm(`Remove “${ev.title}”? If it has bookings it will be cancelled and all bookings cancelled.`)) return;
    try { const { data } = await api.delete(`/events/${ev._id}`); setMsg(data.message); load(); } catch (e) { setError(errMsg(e)); }
  };

  if (!events) return <p className="muted">Loading…</p>;
  const active = events.filter((e) => e.status === 'published');
  const sold = events.reduce((s, e) => s + (e.status === 'published' ? e.booked : 0), 0);
  const revenue = events.reduce((s, e) => s + e.revenue, 0);
  const chart = active.map((e) => ({ name: e.title.length > 14 ? `${e.title.slice(0, 13)}…` : e.title, revenue: e.revenue }));

  return (
    <div>
      <div className="between page-head"><h1>Organizer dashboard</h1><Link className="btn" to="/dashboard/new">Create event</Link></div>
      {error && <div className="alert">{error}</div>}
      {msg && <div className="alert ok">{msg}</div>}
      <section className="stats">
        <div className="card stat"><span>Active events</span><strong>{active.length}</strong></div>
        <div className="card stat"><span>Tickets sold</span><strong>{sold}</strong></div>
        <div className="card stat"><span>Revenue</span><strong>{price(revenue) === 'Free' ? '₹0' : price(revenue)}</strong></div>
      </section>

      {chart.length > 0 && (
        <div className="card">
          <h3>Revenue by event</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chart}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#3a3052" />
              <XAxis dataKey="name" stroke="#a79bc4" /><YAxis width={55} stroke="#a79bc4" />
              <Tooltip formatter={(v) => `₹${v.toLocaleString('en-IN')}`} contentStyle={{ background: '#1e1830', border: '1px solid #3a3052' }} />
              <Bar dataKey="revenue" fill="#ff5d8f" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="card">
        <h3>Your events</h3>
        {events.length === 0 ? <p className="muted">You haven’t created an event yet. Create your first one.</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Event</th><th>Date</th><th>Sold</th><th>Revenue</th><th>Status</th><th /></tr></thead>
              <tbody>
                {events.map((e) => (
                  <tr key={e._id}>
                    <td><Link to={`/events/${e._id}`}>{e.title}</Link></td>
                    <td>{fmtDate(e.date)}</td>
                    <td>{e.booked}/{e.capacity}</td>
                    <td>₹{e.revenue.toLocaleString('en-IN')}</td>
                    <td><span className={`badge ${e.status === 'published' ? 'confirmed' : 'cancelled'}`}>{e.status}</span></td>
                    <td className="r nowrap">
                      <Link className="btn ghost sm" to={`/dashboard/events/${e._id}/attendees`}>Attendees</Link>{' '}
                      {e.status === 'published' && <Link className="btn ghost sm" to={`/dashboard/edit/${e._id}`}>Edit</Link>}{' '}
                      {e.status === 'published' && <button className="btn danger sm" onClick={() => remove(e)}>Remove</button>}
                    </td>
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
