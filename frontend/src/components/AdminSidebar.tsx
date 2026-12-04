import { NavLink, useNavigate } from 'react-router-dom';
import '../styles/admin-sidebar.css';

function AdminSidebar() {
  const navigate = useNavigate();

  return (
    <aside className="admin-sidebar">

      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">E</div>
          <h2>EVENTIFY<span>.</span></h2>
        </div>
        <p>ADMIN CONTROL CENTER</p>
      </div>

      {/* Navigation */}
      <div className="sidebar-label">MAIN MENU</div>

      <nav className="sidebar-menu">

        <NavLink to="/admin" end>
          <span className="material-symbols-outlined sidebar-icon">dashboard</span>
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/admin/add-event">
          <span className="material-symbols-outlined sidebar-icon">add_circle</span>
          <span>Add New Event</span>
        </NavLink>

        <div className="sidebar-label sidebar-management-label">
          MANAGEMENT
        </div>

        <NavLink to="/admin/users">
          <span className="material-symbols-outlined sidebar-icon">group</span>
          <span>Manage Users</span>
        </NavLink>

        <NavLink to="/admin/events">
          <span className="material-symbols-outlined sidebar-icon">event</span>
          <span>Manage Events</span>
        </NavLink>

        <NavLink to="/admin/organizers">
          <span className="material-symbols-outlined sidebar-icon">badge</span>
          <span>Manage Organizers</span>
        </NavLink>

        <NavLink to="/admin/categories">
          <span className="material-symbols-outlined sidebar-icon">category</span>
          <span>Categories</span>
        </NavLink>

        <NavLink to="/admin/payments">
          <span className="material-symbols-outlined sidebar-icon">payments</span>
          <span>Payments</span>
        </NavLink>

        <NavLink to="/admin/cancellations">
        <span className="material-symbols-outlined sidebar-icon">event_busy</span>
        <span>Cancellations</span>
        </NavLink>

        <NavLink to="/admin/reports">
        <span className="material-symbols-outlined sidebar-icon">
        analytics
        </span>
        <span>Reports & Analytics</span>
        </NavLink>

        <NavLink to="/admin/reported-content">
          <span className="material-symbols-outlined sidebar-icon">flag</span>
          <span>Reported Content</span>
        </NavLink>

        {/* QR Scanner */}
        <NavLink to="/admin/qr-scanner">
          <span className="material-symbols-outlined sidebar-icon">qr_code_scanner</span>
          <span>QR Scanner</span>
        </NavLink>

      </nav>

      {/* Bottom Section */}
      <div className="sidebar-bottom">
        <div className="sidebar-admin-info">
          <div className="sidebar-admin-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <span>Platform Manager</span>
          </div>
        </div>

        <button
          className="sidebar-logout"
          onClick={() => navigate('/')}
        >
          <span className="material-symbols-outlined">arrow_back</span>
          <span>Back to Website</span>
        </button>

        <p className="sidebar-version">EVENTIFY ADMIN PANEL · v1.0</p>
      </div>

    </aside>
  );
}

export default AdminSidebar;