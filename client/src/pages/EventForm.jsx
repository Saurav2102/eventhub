import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { CATEGORIES, toInputDateTime } from '../utils.js';

const blank = { title: '', description: '', category: 'Music', venue: '', city: '', date: '', price: 0, capacity: 100, image: '' };

export default function EventForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (id) api.get(`/events/${id}`).then((r) => setForm({ ...r.data, date: toInputDateTime(r.data.date), image: r.data.image || '' })).catch((e) => setError(errMsg(e)));
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim() || !form.description.trim() || !form.venue.trim() || !form.city.trim()) return setError('Title, description, venue and city are required');
    if (!form.date) return setError('Choose the event date and time');
    if (!id && new Date(form.date) <= new Date()) return setError('Event date must be in the future');
    if (Number(form.price) < 0) return setError('Price cannot be negative');
    if (!(Number(form.capacity) >= 1)) return setError('Capacity must be at least 1');
    if (form.image && !/^https?:\/\/\S+$/.test(form.image)) return setError('Image must be a valid URL starting with http(s)');
    setBusy(true);
    try {
      const body = { ...form, date: new Date(form.date).toISOString(), price: Number(form.price), capacity: Number(form.capacity) };
      if (id) await api.put(`/events/${id}`, body); else await api.post('/events', body);
      nav('/dashboard');
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <form className="card auth-form wide" onSubmit={submit} noValidate>
      <h2>{id ? 'Edit event' : 'Create event'}</h2>
      {error && <div className="alert">{error}</div>}
      <label>Title<input value={form.title} maxLength={100} onChange={set('title')} /></label>
      <label>Description<textarea rows="5" maxLength={2000} value={form.description} onChange={set('description')} /></label>
      <div className="two">
        <label>Category<select value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Date and time<input type="datetime-local" value={form.date} onChange={set('date')} /></label>
        <label>Venue<input value={form.venue} onChange={set('venue')} /></label>
        <label>City<input value={form.city} onChange={set('city')} /></label>
        <label>Ticket price (₹, 0 for free)<input type="number" min="0" value={form.price} onChange={set('price')} /></label>
        <label>Capacity<input type="number" min="1" value={form.capacity} onChange={set('capacity')} /></label>
      </div>
      <label>Image URL (optional)<input value={form.image} onChange={set('image')} placeholder="https://…" /></label>
      <div className="actions"><button className="btn" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Publish event'}</button><button type="button" className="btn ghost" onClick={() => nav('/dashboard')}>Cancel</button></div>
    </form>
  );
}
