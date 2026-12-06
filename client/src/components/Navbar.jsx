import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand">Event<b>Hub</b></Link>
        <nav className="links">
          <NavLink to="/" end>Explore</NavLink>
          {user?.role === 'user' && (<><NavLink to="/bookings">My bookings</NavLink><NavLink to="/saved">Saved</NavLink></>)}
          {user?.role === 'organizer' && <NavLink to="/dashboard">Organizer dashboard</NavLink>}
        </nav>
        <div className="who">
          {user ? (
            <>
              <span className="muted hide-sm">{user.name} · {user.role}</span>
              <button className="btn ghost sm" onClick={() => { logout(); nav('/'); }}>Log out</button>
            </>
          ) : (
            <>
              <Link className="btn ghost sm" to="/login">Log in</Link>
              <Link className="btn sm" to="/register">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
