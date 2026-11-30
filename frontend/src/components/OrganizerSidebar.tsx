import { NavLink, useNavigate } from 'react-router-dom';
import '../styles/organizer-sidebar.css';

function OrganizerSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    const confirmLogout = window.confirm('Are you sure you want to logout?');
    if (confirmLogout) {
      navigate('/login');
    }
  };

  return (
    <aside className="organizer-sidebar">
      <div className="organizer-sidebar-logo">
        <h2>Eventify</h2>
        <p>Organizer Control Center</p>
      </div>

      <nav className="organizer-sidebar-links">
        <NavLink to="/organizer/dashboard" end>
          <span className="material-symbols-outlined text-[19px]">dashboard</span>
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/organizer/add-event">
          <span className="material-symbols-outlined text-[19px]">add_circle</span>
          <span>Create New Event</span>
        </NavLink>

        <NavLink to="/organizer/events">
          <span className="material-symbols-outlined text-[19px]">event</span>
          <span>Manage My Events</span>
        </NavLink>

        <NavLink to="/organizer/attendees">
          <span className="material-symbols-outlined text-[19px]">group</span>
          <span>Manage Attendees</span>
        </NavLink>

        <NavLink to="/organizer/bookings">
          <span className="material-symbols-outlined text-[19px]">confirmation_number</span>
          <span>Bookings & Revenue</span>
        </NavLink>

        <NavLink to="/organizer/reports">
          <span className="material-symbols-outlined text-[19px]">insights</span>
          <span>Event Reports</span>
        </NavLink>

        <button
          className="organizer-website-btn flex items-center justify-center gap-2"
          onClick={() => navigate('/events')}
        >
          <span className="material-symbols-outlined text-[18px]">home</span>
          <span>Back to Website</span>
        </button>

        <button
          className="organizer-logout-btn flex items-center justify-center gap-2"
          onClick={handleLogout}
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          <span>Logout</span>
        </button>
      </nav>
    </aside>
  );
}

export default OrganizerSidebar;