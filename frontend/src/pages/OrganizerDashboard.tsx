import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

import OrganizerSidebar from '../components/OrganizerSidebar';
import { getAuthToken } from '../utils/auth';
import '../styles/organizer-dashboard.css';
import { API_BASE_URL } from '../config/env';

interface EventItem {
  id?: string | number;
  title?: string;
  category?: string;
}

interface Booking {
  bookingId?: string | number;
  id?: string | number;
  eventId?: string | number;
  eventTitle?: string;
  eventName?: string;
  attendeeName?: string;
  attendeeEmail?: string;
  totalPrice?: number;
  ticketPrice?: number;
  quantity?: number;
  paymentStatus?: string;
  status?: string;
  paymentDate?: string;
  bookingDate?: string;
  createdAt?: string;
  date?: string;
}

function OrganizerDashboard() {
  const navigate = useNavigate();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = getAuthToken();
        const response = await fetch(`${API_BASE_URL}/api/organizers/dashboard`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        if (!response.ok) {
          throw new Error('Failed to load organizer dashboard');
        }

        const data = await response.json();
        setEvents(Array.isArray(data.events) ? data.events : []);
        setBookings(Array.isArray(data.bookings) ? data.bookings : []);
      } catch (error) {
        console.error('Dashboard loading error:', error);
        setEvents([]);
        setBookings([]);
      }
    };

    fetchDashboard();
  }, []);

  const successfulBookings = bookings.filter((booking) => {
    const status = (
      booking.paymentStatus || booking.status || ''
    ).toLowerCase();

    return (
      status.includes('success') ||
      status.includes('paid') ||
      status.includes('complete')
    );
  });

  const totalRevenue = successfulBookings.reduce((sum, booking) => {
    const amount = Number(
      booking.totalPrice ??
      Number(booking.ticketPrice || 0) *
      Number(booking.quantity || 1)
    );

    return sum + amount;
  }, 0);

  const registeredUsers = new Set(
    bookings
      .map((booking) => booking.attendeeEmail)
      .filter(Boolean)
  ).size;

  const filteredBookings = bookings.filter((booking) => {
    const status = (
      booking.paymentStatus || booking.status || ''
    ).toLowerCase();

    const matchesFilter =
      filter === 'All' ||
      (filter === 'Completed' &&
        (status.includes('success') || status.includes('paid') || status.includes('complete'))) ||
      (filter === 'Pending' && status.includes('pending'));

    const matchesSearch = [
      booking.eventTitle,
      booking.eventName,
      booking.attendeeName,
      booking.attendeeEmail
    ]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const monthlyRevenue = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const month = date.getMonth();
    const year = date.getFullYear();

    const amount = successfulBookings.reduce((sum, booking) => {
      const bookingDate = new Date(
        booking.paymentDate ||
        booking.bookingDate ||
        booking.createdAt ||
        booking.date ||
        ''
      );

      if (
        !Number.isNaN(bookingDate.getTime()) &&
        bookingDate.getMonth() === month &&
        bookingDate.getFullYear() === year
      ) {
        return sum + Number(
          booking.totalPrice ??
          Number(booking.ticketPrice || 0) *
          Number(booking.quantity || 1)
        );
      }

      return sum;
    }, 0);

    return {
      label: date.toLocaleString('en-IN', { month: 'short' }),
      amount
    };
  });

  const categorySales = events.map((event) => {
    const matchingBookings = successfulBookings.filter(
      (booking) =>
        String(booking.eventId) === String(event.id)
    );

    return {
      category: event.category || 'Other',
      count: matchingBookings.length
    };
  });

  const exportCSV = () => {
    const rows = [
      ['Event', 'Attendee', 'Email', 'Tickets', 'Amount', 'Status'],
      ...filteredBookings.map((booking) => [
        booking.eventTitle || booking.eventName || 'Event',
        booking.attendeeName || '',
        booking.attendeeEmail || '',
        booking.quantity || 1,
        booking.totalPrice ?? booking.ticketPrice ?? 0,
        booking.paymentStatus || booking.status || 'Unknown'
      ])
    ];

    const csv = rows
      .map((row) =>
        row.map((value) =>
          `"${String(value).replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\n');

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'eventify-bookings.csv';
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="organizer-dashboard">
      <OrganizerSidebar />

      <main className="organizer-dashboard-content">

        <header className="ops-topbar">
          <input
            type="text"
            placeholder="Search attendees, orders, events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button onClick={() => navigate('/organizer/add-event')}>
            + Create Event
          </button>

          <div className="ops-profile">
            <strong>Event Organizer</strong>
            <span>Master Organizer</span>
          </div>
        </header>

        <section className="ops-heading">
          <div>
            <span className="ops-live">● LIVE OPS ENGINE ACTIVE</span>
            <h1>Organizer & Admin Dashboard</h1>
            <p>Monitor your events, bookings and revenue.</p>
          </div>

          <button className="ops-export" onClick={exportCSV}>
            Export CSV Report
          </button>
        </section>

        <section className="ops-stats">
          <div className="ops-stat-card">
            <span>Total Events</span>
            <h2>{events.length}</h2>
            <p>Events created</p>
          </div>

          <div className="ops-stat-card">
            <span>Total Bookings</span>
            <h2>{bookings.length}</h2>
            <p>All registrations</p>
          </div>

          <div className="ops-stat-card">
            <span>Total Revenue</span>
            <h2>₹{totalRevenue.toLocaleString('en-IN')}</h2>
            <p>Successful payments</p>
          </div>

          <div className="ops-stat-card">
            <span>Registered Users</span>
            <h2>{registeredUsers}</h2>
            <p>Unique attendees with email</p>
          </div>
        </section>

        <section className="ops-analytics">
          <div className="ops-panel ops-revenue-panel">
            <div className="ops-panel-heading">
              <div>
                <h2>Revenue & Ticket Sales Trend</h2>
                <p>Monthly successful booking revenue</p>
              </div>
              <span>Monthly</span>
            </div>

            <div className="ops-line-chart">
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={monthlyRevenue}>
                  <defs>
                    <linearGradient
                      id="revenueGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#a78bfa"
                        stopOpacity={0.4}
                      />
                      <stop
                        offset="95%"
                        stopColor="#8b5cf6"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#293047"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="label"
                    stroke="#8b93a7"
                    tick={{ fill: '#9ca3af', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    stroke="#8b93a7"
                    tick={{ fill: '#9ca3af', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `₹${value}`}
                  />

                  <Tooltip
                    contentStyle={{
                      background: '#151a2e',
                      border: '1px solid #8b5cf6',
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                    formatter={(value) => [
                      `₹${Number(value).toLocaleString('en-IN')}`,
                      'Revenue'
                    ]}
                  />

                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#a78bfa"
                    strokeWidth={3}
                    fill="url(#revenueGradient)"
                    activeDot={{
                      r: 6,
                      fill: '#c084fc'
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="ops-panel">
            <h2>Sales by Category</h2>
            <p className="ops-panel-subtitle">
              Successful bookings by event
            </p>

            {categorySales.length === 0 ? (
              <p className="ops-empty">No event data available yet.</p>
            ) : (
              categorySales.map((item, index) => (
                <div className="ops-category-item" key={index}>
                  <div>
                    <span>{item.category}</span>
                    <strong>{item.count}</strong>
                  </div>
                  <div className="ops-category-track">
                    <div
                      style={{
                        width: `${Math.min(
                          100,
                          (item.count /
                            Math.max(
                              1,
                              ...categorySales.map((c) => c.count)
                            )) * 100
                        )}%`
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="ops-panel ops-bookings-panel">
          <div className="ops-panel-heading">
            <div>
              <h2>Recent Bookings & Registrations</h2>
              <p>View attendee booking information</p>
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option>All</option>
              <option>Completed</option>
              <option>Pending</option>
            </select>
          </div>

          <div className="ops-table-wrapper">
            <table className="ops-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Attendee</th>
                  <th>Tickets</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="ops-empty">
                      No bookings found.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((booking, index) => (
                    <tr key={booking.bookingId ?? booking.id ?? index}>
                      <td>
                        {booking.eventTitle ||
                          booking.eventName ||
                          'Event'}
                      </td>

                      <td>
                        <strong>{booking.attendeeName || 'Attendee'}</strong>
                        <small>{booking.attendeeEmail || ''}</small>
                      </td>

                      <td>{booking.quantity || 1}</td>

                      <td>
                        ₹{Number(
                          booking.totalPrice ??
                          booking.ticketPrice ??
                          0
                        ).toLocaleString('en-IN')}
                      </td>

                      <td>
                        <span className="ops-status">
                          {booking.paymentStatus ||
                            booking.status ||
                            'Unknown'}
                        </span>
                      </td>

                      <td>
                        {booking.paymentDate ||
                          booking.bookingDate ||
                          booking.createdAt ||
                          booking.date ||
                          '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="ops-panel ops-quick-actions">
          <h2>Quick Actions</h2>

          <div>
            <button onClick={() => navigate('/organizer/add-event')}>
              + Create New Event
            </button>

            <button onClick={() => navigate('/organizer/events')}>
              Manage My Events
            </button>

            <button onClick={() => navigate('/organizer/attendees')}>
              Manage Attendees
            </button>

            <button onClick={() => navigate('/organizer/bookings')}>
              Orders & Buyers
            </button>
          </div>
        </section>

      </main>
    </div>
  );
}

export default OrganizerDashboard;