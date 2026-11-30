import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

interface Booking {
  bookingId?: string | number;
  totalPrice?: number;
  ticketPrice?: number;
  quantity?: number;
  paymentStatus?: string;
  status?: string;
}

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
    const loadLocalData = () => {
      try {
        const events = JSON.parse(
          localStorage.getItem('adminEvents') || '[]'
        );

        const bookings: Booking[] = JSON.parse(
          localStorage.getItem('myBookings') || '[]'
        );

        setTotalEvents(Array.isArray(events) ? events.length : 0);

        const safeBookings = Array.isArray(bookings) ? bookings : [];

        const uniqueBookings = Array.from(
          new Map(
            safeBookings.map((booking, index) => [
              booking.bookingId ?? `booking-${index}`,
              booking
            ])
          ).values()
        );

        setTotalBookings(uniqueBookings.length);

        const successfulBookings = uniqueBookings.filter((booking) => {
          const status = (
            booking.paymentStatus || booking.status || ''
          ).toLowerCase();

          return (
            status.includes('success') ||
            status.includes('paid') ||
            status.includes('complete')
          );
        });

        const revenue = successfulBookings.reduce((sum, booking) => {
          const amount = Number(
            booking.totalPrice ??
            (
              Number(booking.ticketPrice || 0) *
              Number(booking.quantity || 1)
            )
          );

          return sum + amount;
        }, 0);

        setTotalRevenue(revenue);
      } catch (error) {
        console.error('Error loading local dashboard data:', error);
      }
    };

    const loadDashboard = async () => {
      try {
        const token = localStorage.getItem('token');

        const response = await fetch(
          'http://localhost:5001/api/admin/stats',
          {
            headers: token
              ? { Authorization: `Bearer ${token}` }
              : {}
          }
        );

        if (!response.ok) {
          throw new Error('Unable to load dashboard statistics');
        }

        const data = await response.json();

        setTotalEvents(Number(data.totalEvents || 0));
        setTotalBookings(Number(data.totalBookings || 0));
        setTotalRevenue(Number(data.totalRevenue || 0));
        setTotalUsers(Number(data.totalUsers || 0));
        setRecentBookings(
          Array.isArray(data.recentBookings) ? data.recentBookings : []
        );
      } catch (error) {
        console.error('Using local dashboard data:', error);
        loadLocalData();
        setTotalUsers(2);
        setRecentBookings([]);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main">
        <div className="admin-header">
          <h1>Admin Dashboard</h1>
          <p>Overview of Eventify's performance and live metrics.</p>
        </div>

        {loading ? (
          <p style={{ color: '#9ca3af', padding: '20px' }}>
            Loading analytics...
          </p>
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
                <p className="stat-number">
                  ₹{totalRevenue.toLocaleString('en-IN')}
                </p>
                <span className="stat-label">Gross Platform Sales</span>
              </div>

              <div className="stat-card">
                <h3>Registered Users</h3>
                <p className="stat-number">{totalUsers}</p>
                <span className="stat-label">Attendees & Organizers</span>
              </div>
            </div>

            <div
              className="admin-actions"
              style={{
                marginTop: '30px',
                display: 'flex',
                gap: '15px'
              }}
            >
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

            <div className="admin-section" style={{ marginTop: '40px' }}>
              <h2 style={{ fontSize: '20px', marginBottom: '15px' }}>
                Recent Bookings
              </h2>

              {recentBookings.length === 0 ? (
                <p style={{ color: '#9ca3af' }}>
                  No backend bookings recorded yet.
                </p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      textAlign: 'left',
                      background: '#111629',
                      borderRadius: '12px'
                    }}
                  >
                    <thead>
                      <tr
                        style={{
                          borderBottom: '1px solid rgba(255,255,255,0.08)',
                          color: '#9ca3af'
                        }}
                      >
                        <th style={{ padding: '12px 16px' }}>Event</th>
                        <th style={{ padding: '12px 16px' }}>Attendee</th>
                        <th style={{ padding: '12px 16px' }}>Tickets</th>
                        <th style={{ padding: '12px 16px' }}>Amount</th>
                        <th style={{ padding: '12px 16px' }}>Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentBookings.map((booking) => (
                        <tr
                          key={booking.id}
                          style={{
                            borderBottom: '1px solid rgba(255,255,255,0.04)'
                          }}
                        >
                          <td style={{ padding: '12px 16px', fontWeight: 600 }}>
                            {booking.event_title}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            {booking.attendee_name} ({booking.attendee_email})
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            {booking.quantity}
                          </td>
                          <td style={{ padding: '12px 16px', color: '#4ade80' }}>
                            {Number(booking.total_price) === 0
                              ? 'Free'
                              : `₹${booking.total_price}`}
                          </td>
                          <td
                            style={{
                              padding: '12px 16px',
                              color: '#9ca3af',
                              fontSize: '13px'
                            }}
                          >
                            {new Date(booking.created_at).toLocaleDateString()}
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