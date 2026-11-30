import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

interface RecentBooking {
  id: number;
  attendee_name: string;
  attendee_email: string;
  quantity: number;
  total_price: number;
  created_at: string;
  event_title: string;
}

function AdminDashboard() {
  const navigate = useNavigate();

  const [totalEvents, setTotalEvents] = useState(0);
  const [totalBookings, setTotalBookings] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5001/api/admin/stats')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setTotalEvents(data.totalEvents || 0);
          setTotalBookings(data.totalBookings || 0);
          setTotalRevenue(data.totalRevenue || 0);
          setTotalUsers(data.totalUsers || 0);
          setRecentBookings(data.recentBookings || []);
        }
        setLoading(false);
      })
      .catch(() => {
        // Fallback to localStorage
        const events = JSON.parse(localStorage.getItem('adminEvents') || '[]');
        const bookings = JSON.parse(localStorage.getItem('myBookings') || '[]');
        setTotalEvents(events.length + 6);
        setTotalBookings(bookings.length);
        const revenue = bookings.reduce((sum: number, b: any) => sum + Number(b.totalPrice || 0), 0);
        setTotalRevenue(revenue);
        setLoading(false);
      });
  }, []);

  return (
    <div className="admin-container">
      <AdminSidebar />

      <main className="admin-main">
        <div className="admin-header">
          <h1>Admin Dashboard</h1>
          <p>Overview of Eventify's performance and live metrics.</p>
        </div>

        {loading ? (
          <p style={{ color: '#9ca3af', padding: '20px' }}>Loading analytics...</p>
        ) : (
          <>
            <div className="admin-stats-grid">
              <div className="stat-card">
                <h3>Total Events</h3>
                <p className="stat-number">{totalEvents}</p>
                <span className="stat-label">Active on Platform</span>
              </div>

              <div className="stat-card">
                <h3>Total Bookings</h3>
                <p className="stat-number">{totalBookings}</p>
                <span className="stat-label">Tickets Reserved</span>
              </div>

              <div className="stat-card">
                <h3>Total Revenue</h3>
                <p className="stat-number">₹{totalRevenue.toLocaleString()}</p>
                <span className="stat-label">Gross Platform Sales</span>
              </div>

              <div className="stat-card">
                <h3>Registered Users</h3>
                <p className="stat-number">{totalUsers || 2}</p>
                <span className="stat-label">Attendees & Organizers</span>
              </div>
            </div>

            <div className="admin-actions" style={{ marginTop: '30px', display: 'flex', gap: '15px' }}>
              <button
                className="add-event-btn"
                onClick={() => navigate('/admin/add-event')}
              >
                + Add New Event
              </button>
              <button
                className="add-event-btn"
                style={{ background: 'rgba(255,255,255,0.08)' }}
                onClick={() => navigate('/admin/manage-events')}
              >
                Manage All Events
              </button>
            </div>

            {/* Recent Bookings Feed */}
            <div className="admin-section" style={{ marginTop: '40px' }}>
              <h2 style={{ fontSize: '20px', marginBottom: '15px' }}>Recent Bookings</h2>
              {recentBookings.length === 0 ? (
                <p style={{ color: '#9ca3af' }}>No bookings recorded yet.</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: '#111629', borderRadius: '12px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#9ca3af' }}>
                        <th style={{ padding: '12px 16px' }}>Event</th>
                        <th style={{ padding: '12px 16px' }}>Attendee</th>
                        <th style={{ padding: '12px 16px' }}>Tickets</th>
                        <th style={{ padding: '12px 16px' }}>Amount</th>
                        <th style={{ padding: '12px 16px' }}>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentBookings.map((b) => (
                        <tr key={b.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                          <td style={{ padding: '12px 16px', fontWeight: 600 }}>{b.event_title}</td>
                          <td style={{ padding: '12px 16px' }}>{b.attendee_name} ({b.attendee_email})</td>
                          <td style={{ padding: '12px 16px' }}>{b.quantity}</td>
                          <td style={{ padding: '12px 16px', color: '#4ade80' }}>
                            {Number(b.total_price) === 0 ? 'Free' : `₹${b.total_price}`}
                          </td>
                          <td style={{ padding: '12px 16px', color: '#9ca3af', fontSize: '13px' }}>
                            {new Date(b.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
