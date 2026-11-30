import { NavLink, useNavigate } from 'react-router-dom';
import '../styles/admin-sidebar.css';

function AdminSidebar() {
  const navigate = useNavigate();

  return (
    <aside className="admin-sidebar">
      <div className="sidebar-logo">
        <h2>EVENTIFY</h2>
        <p>Admin Control Center</p>
      </div>

      <nav className="sidebar-menu">
        <NavLink to="/admin" end>
          <span className="material-symbols-outlined text-[19px]">dashboard</span>
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/admin/add-event">
          <span className="material-symbols-outlined text-[19px]">add_circle</span>
          <span>Add New Event</span>
        </NavLink>

        <NavLink to="/admin/users">
          <span className="material-symbols-outlined text-[19px]">group</span>
          <span>Manage Users</span>
        </NavLink>

        <NavLink to="/admin/events">
          <span className="material-symbols-outlined text-[19px]">event</span>
          <span>Manage Events</span>
        </NavLink>

        <NavLink to="/admin/organizers">
          <span className="material-symbols-outlined text-[19px]">badge</span>
          <span>Manage Organizers</span>
        </NavLink>

        <NavLink to="/admin/categories">
          <span className="material-symbols-outlined text-[19px]">category</span>
          <span>Categories</span>
        </NavLink>

        <NavLink to="/admin/payments">
          <span className="material-symbols-outlined text-[19px]">payments</span>
          <span>Payments</span>
        </NavLink>

        <NavLink to="/admin/reports">
          <span className="material-symbols-outlined text-[19px]">flag</span>
          <span>Reported Content</span>
        </NavLink>
      </nav>

      <button
        className="sidebar-logout flex items-center justify-center gap-2"
        onClick={() => navigate('/')}
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        <span>Back to Website</span>
      </button>
    </aside>
  );
}

export default AdminSidebar;