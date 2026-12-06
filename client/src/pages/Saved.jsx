import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import EventCard from '../components/EventCard.jsx';

export default function Saved() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/events/saved/list').then((r) => setItems(r.data)).catch((e) => setError(errMsg(e))); }, []);
  return (
    <div>
      <h1>Saved events</h1>
      {error && <div className="alert">{error}</div>}
      {!items ? <p className="muted">Loading…</p> : items.length === 0 ? <p className="muted">Nothing saved yet. <Link to="/">Find events to save</Link></p> : <div className="grid">{items.map((e) => <EventCard key={e._id} ev={e} />)}</div>}
    </div>
  );
}
