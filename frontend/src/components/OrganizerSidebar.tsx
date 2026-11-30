import { NavLink, useNavigate } from 'react-router-dom';
import '../styles/organizer-sidebar.css';

function OrganizerSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      'Are you sure you want to logout?'
    );

    if (confirmLogout) {
      navigate('/login');
    }
  };

  return (
    <aside className="organizer-sidebar">

      <div className="organizer-sidebar-logo">
        <h2>Eventify</h2>
        <p>Organizer Panel</p>
      </div>

      <nav className="organizer-sidebar-links">

        <NavLink to="/organizer/dashboard" end>
          📊 Dashboard
        </NavLink>

        <NavLink to="/organizer/add-event">
          ➕ Create New Event
        </NavLink>

        <NavLink to="/organizer/events">
          📅 Manage My Events
        </NavLink>

        <NavLink to="/organizer/attendees">
          👥 Manage Attendees
        </NavLink>

        <NavLink to="/organizer/bookings">
          🎟️ Bookings & Payments
        </NavLink>

        <NavLink to="/organizer/reports">
          📈 Event Reports
        </NavLink>

        <button
          className="organizer-website-btn"
          onClick={() => navigate('/events')}
        >
          🏠 Back to Website
        </button>

        <button
          className="organizer-logout-btn"
          onClick={handleLogout}
        >
          🚪 Logout
        </button>

      </nav>
    </aside>
  );
}

export default OrganizerSidebar;