import { NavLink, useNavigate } from 'react-router-dom';
import '../styles/admin-sidebar.css';

function AdminSidebar() {
  const navigate = useNavigate();

  return (
    <aside className="admin-sidebar">

      <div className="sidebar-logo">
        <h2>EVENTIFY</h2>
        <p>Admin Panel</p>
      </div>

      <nav className="sidebar-menu">

        <NavLink to="/admin" end>
          📊 Dashboard
        </NavLink>

        <NavLink to="/admin/add-event">
          ➕ Add New Event
        </NavLink>

        <NavLink to="/admin/users">
          👥 Manage Users
        </NavLink>

        <NavLink to="/admin/events">
          📅 Manage Events
        </NavLink>

        <NavLink to="/admin/organizers">
          🧑‍💼 Manage Organizers
        </NavLink>

        <NavLink to="/admin/categories">
          🏷️ Categories
        </NavLink>

        <NavLink to="/admin/payments">
          💳 Payments
        </NavLink>

        <NavLink to="/admin/reports">
          🚩 Reported Content
        </NavLink>

      </nav>

      <button
        className="sidebar-logout"
        onClick={() => navigate('/')}
      >
        ↩ Back to Website
      </button>

    </aside>
  );
}

export default AdminSidebar;