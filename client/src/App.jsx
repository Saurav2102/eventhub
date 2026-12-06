import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import Events from './pages/Events.jsx';
import EventDetail from './pages/EventDetail.jsx';
import Auth from './pages/Auth.jsx';
import MyBookings from './pages/MyBookings.jsx';
import Ticket from './pages/Ticket.jsx';
import Saved from './pages/Saved.jsx';
import Dashboard from './pages/Dashboard.jsx';
import EventForm from './pages/EventForm.jsx';
import Attendees from './pages/Attendees.jsx';

// Route guard with optional role check
function Private({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center muted">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Events />} />
          <Route path="/events/:id" element={<EventDetail />} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route path="/bookings" element={<Private role="user"><MyBookings /></Private>} />
          <Route path="/tickets/:id" element={<Private role="user"><Ticket /></Private>} />
          <Route path="/saved" element={<Private role="user"><Saved /></Private>} />
          <Route path="/dashboard" element={<Private role="organizer"><Dashboard /></Private>} />
          <Route path="/dashboard/new" element={<Private role="organizer"><EventForm /></Private>} />
          <Route path="/dashboard/edit/:id" element={<Private role="organizer"><EventForm /></Private>} />
          <Route path="/dashboard/events/:id/attendees" element={<Private role="organizer"><Attendees /></Private>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}
