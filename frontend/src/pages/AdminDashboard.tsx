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

function AdminDashboard() {
  const navigate = useNavigate();

  const [totalEvents, setTotalEvents] = useState(0);
  const [totalBookings, setTotalBookings] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    try {
      const events = JSON.parse(
        localStorage.getItem('adminEvents') || '[]'
      );

      setTotalEvents(Array.isArray(events) ? events.length : 0);

      const bookings: Booking[] = JSON.parse(
        localStorage.getItem('myBookings') || '[]'
      );

      if (!Array.isArray(bookings)) {
        setTotalBookings(0);
        setTotalRevenue(0);
        return;
      }

      // Remove duplicate booking records
      const uniqueBookings = Array.from(
        new Map(
          bookings.map((booking, index) => [
            booking.bookingId != null
              ? booking.bookingId
              : `booking-${index}`,
            booking
          ])
        ).values()
      );

      setTotalBookings(uniqueBookings.length);

      // Calculate revenue only from successful payments
      const successfulBookings = uniqueBookings.filter(
        (booking) => {
          const status = (
            booking.paymentStatus || booking.status || ''
          ).toLowerCase();

          return (
            status.includes('success') ||
            status.includes('paid') ||
            status.includes('complete')
          );
        }
      );

      const revenue = successfulBookings.reduce(
        (sum, booking) => {
          const amount = Number(
            booking.totalPrice ??
            (
              Number(booking.ticketPrice || 0) *
              Number(booking.quantity || 1)
            )
          );

          return sum + amount;
        },
        0
      );

      setTotalRevenue(revenue);

    } catch (error) {
      console.error('Error loading admin dashboard:', error);
    }
  }, []);

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-dashboard">

        <div className="admin-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Welcome to the Eventify Admin Panel</p>
          </div>

          <button onClick={() => navigate('/events')}>
            Back to Website
          </button>
        </div>

        <div className="admin-stats">

          <div className="admin-stat-card">
            <h3>Total Events</h3>
            <p>{totalEvents}</p>
          </div>

          <div className="admin-stat-card">
            <h3>Total Bookings</h3>
            <p>{totalBookings}</p>
          </div>

          <div className="admin-stat-card">
            <h3>Total Revenue</h3>
            <p>₹{totalRevenue.toLocaleString('en-IN')}</p>
          </div>

        </div>

        <div className="admin-actions">
          <h2>Event Management</h2>

          <button onClick={() => navigate('/admin/add-event')}>
            + Add New Event
          </button>

          <p>
            Manage your events, bookings, and ticket information
            from this dashboard.
          </p>
        </div>

      </main>
    </div>
  );
}

export default AdminDashboard;