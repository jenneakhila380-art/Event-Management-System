import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { getAuthToken } from '../utils/auth';
import '../styles/admin.css';
import '../styles/dashboard.css';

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

interface AnalyticsPoint {
  date: string;
  label: string;
  bookings: number;
  revenue: number;
}

// Booking line graph
function BookingChart({ data }: { data: AnalyticsPoint[] }) {
  const width = 500;
  const height = 190;
  const left = 35;
  const right = 15;
  const top = 15;
  const bottom = 35;

  const maxValue = Math.max(
    ...data.map(item => item.bookings),
    1
  );

  const points = data.map((item, index) => {
    const x = left + index * (width - left - right) /
      Math.max(data.length - 1, 1);

    const y = top + (height - top - bottom) *
      (1 - item.bookings / maxValue);

    return { x, y, ...item };
  });

  const linePath = points
    .map((point, index) =>
      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    )
    .join(' ');

  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x} ${height - bottom} L ${points[0].x} ${height - bottom} Z`
    : '';

  return (
    <div className="analytics-chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img"
        aria-label="Daily booking trends line graph">
        {[0, 1, 2, 3].map((value) => {
          const y = top + value * (height - top - bottom) / 3;

          return (
            <line
              key={value}
              x1={left}
              y1={y}
              x2={width - right}
              y2={y}
              stroke="#263650"
              strokeDasharray="4 5"
            />
          );
        })}

        {areaPath && (
          <path d={areaPath} fill="#3b82f6" opacity="0.14" />
        )}

        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="#60a5fa"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((point, index) => (
          <g key={point.date}>
            <circle
              cx={point.x}
              cy={point.y}
              r="4"
              fill="#60a5fa"
              stroke="#111c32"
              strokeWidth="2"
            />
            <text
              x={point.x}
              y={height - 12}
              fill="#94a3b8"
              fontSize="11"
              textAnchor="middle"
            >
              {point.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// Revenue bar graph
function RevenueChart({ data }: { data: AnalyticsPoint[] }) {
  const width = 500;
  const height = 190;
  const left = 35;
  const right = 15;
  const top = 15;
  const bottom = 35;

  const maxValue = Math.max(
    ...data.map(item => item.revenue),
    1
  );

  const chartWidth = width - left - right;
  const slotWidth = chartWidth / Math.max(data.length, 1);
  const barWidth = Math.min(30, slotWidth * 0.55);
  const chartHeight = height - top - bottom;

  return (
    <div className="analytics-chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img"
        aria-label="Daily revenue bar graph">
        {[0, 1, 2, 3].map(value => {
          const y = top + value * chartHeight / 3;

          return (
            <line
              key={value}
              x1={left}
              y1={y}
              x2={width - right}
              y2={y}
              stroke="#263650"
              strokeDasharray="4 5"
            />
          );
        })}

        {data.map((item, index) => {
          const barHeight = (item.revenue / maxValue) * chartHeight;
          const x = left + index * slotWidth +
            (slotWidth - barWidth) / 2;
          const y = height - bottom - barHeight;

          return (
            <g key={item.date}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(barHeight, 0)}
                rx="5"
                fill="#34d399"
              />
              <text
                x={x + barWidth / 2}
                y={height - 12}
                fill="#94a3b8"
                fontSize="11"
                textAnchor="middle"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();

  const [totalEvents, setTotalEvents] = useState(0);
  const [totalBookings, setTotalBookings] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsPoint[]>([]);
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
        const token = getAuthToken();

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
          Array.isArray(data.recentBookings)
            ? data.recentBookings
            : []
        );

        setAnalytics(
          Array.isArray(data.analytics)
            ? data.analytics
            : []
        );
      } catch (error) {
        console.error('Using local dashboard data:', error);
        loadLocalData();
        setTotalUsers(2);
        setRecentBookings([]);
        setAnalytics([]);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  return (
    <div className="admin-layout dashboard-layout">
      <AdminSidebar />

      <main className="admin-main dashboard-main">

        {/* Dashboard Header */}
        <header className="dashboard-topbar">
          <div>
            <span className="dashboard-eyebrow">
              EVENTIFY / ADMINISTRATION
            </span>
            <h1>Dashboard Overview</h1>
            <p>
              Monitor your platform performance and manage your events.
            </p>
          </div>

          <div className="admin-profile-chip">
            <div className="admin-profile-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Super Admin</span>
            </div>
          </div>
        </header>

        {/* Welcome Banner */}
        <section className="dashboard-welcome">
          <div className="welcome-content">
            <span className="welcome-tag">
              ADMIN CONTROL CENTER
            </span>
            <h2>Welcome to Eventify!</h2>
            <p>
              Here's what's happening across your event management platform.
              Keep track of bookings, revenue and registered users.
            </p>
            <button
              className="welcome-action"
              onClick={() => navigate('/admin/add-event')}
            >
              + Create New Event
            </button>
          </div>

          <div className="welcome-decoration" aria-hidden="true">
            <span>✦</span>
            <span>✧</span>
            <span>◈</span>
          </div>
        </section>

        {/* Platform Statistics */}
        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <h2>Platform Statistics</h2>
              <p>A quick overview of your platform activity</p>
            </div>
            <span className="live-indicator">
              <span /> Live Overview
            </span>
          </div>

          {loading ? (
            <div className="dashboard-loading">
              <div className="dashboard-spinner" />
              Loading dashboard analytics...
            </div>
          ) : (
            <div className="dashboard-stats-grid">

              <div className="dashboard-stat-card purple-stat">
                <div className="stat-card-top">
                  <span className="stat-icon">◈</span>
                  <span className="stat-trend">EVENTS</span>
                </div>
                <p className="dashboard-stat-label">Total Events</p>
                <h3>{totalEvents}</h3>
                <span className="dashboard-stat-footer">
                  Events on the platform
                </span>
              </div>

              <div className="dashboard-stat-card pink-stat">
                <div className="stat-card-top">
                  <span className="stat-icon">▣</span>
                  <span className="stat-trend">BOOKINGS</span>
                </div>
                <p className="dashboard-stat-label">Total Bookings</p>
                <h3>{totalBookings}</h3>
                <span className="dashboard-stat-footer">
                  Tickets reserved
                </span>
              </div>

              <div className="dashboard-stat-card green-stat">
                <div className="stat-card-top">
                  <span className="stat-icon">₹</span>
                  <span className="stat-trend">REVENUE</span>
                </div>
                <p className="dashboard-stat-label">Total Revenue</p>
                <h3>₹{totalRevenue.toLocaleString('en-IN')}</h3>
                <span className="dashboard-stat-footer">
                  Recorded registration revenue
                </span>
              </div>

              <div className="dashboard-stat-card blue-stat">
                <div className="stat-card-top">
                  <span className="stat-icon">♙</span>
                  <span className="stat-trend">USERS</span>
                </div>
                <p className="dashboard-stat-label">Registered Users</p>
                <h3>{totalUsers}</h3>
                <span className="dashboard-stat-footer">
                  Attendees and organizers
                </span>
              </div>

            </div>
          )}
        </section>

        {/* Platform Analytics */}
        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <h2>Platform Analytics</h2>
              <p>Booking and revenue performance over the last 7 days</p>
            </div>
            <span className="analytics-period">LAST 7 DAYS</span>
          </div>

          {loading ? (
            <div className="dashboard-loading">
              Loading platform analytics...
            </div>
          ) : analytics.length === 0 ? (
            <div className="analytics-empty">
              <span>▥</span>
              <h3>No Analytics Available</h3>
              <p>
                Analytics will appear here when dashboard data is available
                from the backend.
              </p>
            </div>
          ) : (
            <div className="analytics-grid">

              <div className="analytics-card">
                <div className="analytics-card-heading">
                  <div>
                    <h3>Booking Trends</h3>
                    <p>Daily ticket bookings</p>
                  </div>
                  <span className="analytics-icon booking-analytics-icon">
                    ↗
                  </span>
                </div>

                <BookingChart data={analytics} />

                <div className="analytics-legend">
                  <span className="booking-legend-dot" />
                  Daily bookings
                </div>
              </div>

              <div className="analytics-card">
                <div className="analytics-card-heading">
                  <div>
                    <h3>Revenue Overview</h3>
                    <p>Daily registration revenue</p>
                  </div>
                  <span className="analytics-icon revenue-analytics-icon">
                    ₹
                  </span>
                </div>

                <RevenueChart data={analytics} />

                <div className="analytics-legend">
                  <span className="revenue-legend-dot" />
                  Daily revenue
                </div>
              </div>

            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Frequently used administration tools</p>
            </div>
          </div>

          <div className="dashboard-quick-actions">
            <button
              className="quick-action-card"
              onClick={() => navigate('/admin/add-event')}
            >
              <span className="quick-action-icon purple-action">＋</span>
              <span>
                <strong>Add New Event</strong>
                <small>Create and publish an event</small>
              </span>
              <span className="quick-arrow">→</span>
            </button>

            <button
              className="quick-action-card"
              onClick={() => navigate('/admin/manage-events')}
            >
              <span className="quick-action-icon pink-action">▤</span>
              <span>
                <strong>Manage Events</strong>
                <small>View and manage all events</small>
              </span>
              <span className="quick-arrow">→</span>
            </button>

            <button
              className="quick-action-card"
              onClick={() => navigate('/admin/users')}
            >
              <span className="quick-action-icon blue-action">♙</span>
              <span>
                <strong>Manage Users</strong>
                <small>View registered platform users</small>
              </span>
              <span className="quick-arrow">→</span>
            </button>
          </div>
        </section>

        {/* Recent Bookings */}
        <section className="dashboard-section recent-bookings-section">
          <div className="dashboard-section-heading">
            <div>
              <h2>Recent Bookings</h2>
              <p>Latest registrations across Eventify</p>
            </div>

            <button
              className="view-all-btn"
              onClick={() => navigate('/admin/manage-payments')}
            >
              View Payments →
            </button>
          </div>

          <div className="recent-bookings-card">
            {loading ? (
              <p className="dashboard-empty">Loading bookings...</p>
            ) : recentBookings.length === 0 ? (
              <div className="dashboard-empty">
                <span>▤</span>
                <h3>No Recent Bookings</h3>
                <p>
                  Backend bookings will appear here when registrations are
                  recorded.
                </p>
              </div>
            ) : (
              <div className="dashboard-table-wrapper">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>EVENT</th>
                      <th>ATTENDEE</th>
                      <th>TICKETS</th>
                      <th>AMOUNT</th>
                      <th>BOOKING DATE</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentBookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>
                          <strong>{booking.event_title}</strong>
                        </td>
                        <td>
                          <div className="attendee-cell">
                            <strong>{booking.attendee_name}</strong>
                            <span>{booking.attendee_email}</span>
                          </div>
                        </td>
                        <td>{booking.quantity}</td>
                        <td className="booking-amount">
                          {Number(booking.total_price) === 0
                            ? 'Free'
                            : `₹${Number(booking.total_price).toLocaleString('en-IN')}`}
                        </td>
                        <td className="booking-date">
                          {new Date(booking.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <footer className="dashboard-footer">
          Eventify Admin Panel <span>•</span> Manage your events, empower your community.
        </footer>

      </main>
    </div>
  );
}

export default AdminDashboard;