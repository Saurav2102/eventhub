import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { errMsg } from '../api.js';

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isLogin && !form.name.trim()) return setError('Name is required');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setBusy(true);
    try {
      const u = await (isLogin ? login({ email: form.email, password: form.password }) : register(form));
      nav(u.role === 'organizer' ? '/dashboard' : '/');
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <form className="card auth-form" onSubmit={submit} noValidate>
      <h2>{isLogin ? 'Log in' : 'Create your account'}</h2>
      {error && <div className="alert">{error}</div>}
      {!isLogin && <label>Name<input value={form.name} onChange={set('name')} /></label>}
      <label>Email<input type="email" value={form.email} onChange={set('email')} /></label>
      <label>Password<input type="password" value={form.password} onChange={set('password')} /></label>
      {!isLogin && (
        <label>I want to
          <select value={form.role} onChange={set('role')}><option value="user">Book tickets (attendee)</option><option value="organizer">Host events (organizer)</option></select>
        </label>
      )}
      <button className="btn" disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Log in' : 'Sign up'}</button>
      <p className="muted small">{isLogin ? 'New here?' : 'Already registered?'} <Link to={isLogin ? '/register' : '/login'}>{isLogin ? 'Create an account' : 'Log in'}</Link></p>
    </form>
  );
}
