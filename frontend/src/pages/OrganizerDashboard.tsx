import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import '../styles/organizer-dashboard.css';
import OrganizerSidebar from '../components/OrganizerSidebar';

interface Booking {
  bookingId?: string | number;
  eventId?: string | number;
  totalPrice?: number;
  ticketPrice?: number;
  quantity?: number;
  paymentStatus?: string;
  status?: string;
}

function OrganizerDashboard() {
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

      if (!Array.isArray(bookings)) return;

      const uniqueBookings = Array.from(
        new Map(
          bookings.map((booking, index) => [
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
          Number(booking.ticketPrice || 0) *
          Number(booking.quantity || 1)
        );

        return sum + amount;
      }, 0);

      setTotalRevenue(revenue);

    } catch (error) {
      console.error('Error loading organizer dashboard:', error);
    }
  }, []);

  return (
    <div className="organizer-dashboard">
        <OrganizerSidebar />
        <main className="organizer-dashboard-content">

      <header className="organizer-dashboard-header">
        <div>
          <h1>Organizer Dashboard</h1>
          <p>Welcome to your Eventify Organizer Panel</p>
        </div>

        <button onClick={() => navigate('/events')}>
          Back to Website
        </button>
      </header>

      <section className="organizer-dashboard-stats">

        <div className="organizer-dashboard-card">
          <h3>Total Events</h3>
          <p>{totalEvents}</p>
        </div>

        <div className="organizer-dashboard-card">
          <h3>Total Bookings</h3>
          <p>{totalBookings}</p>
        </div>

        <div className="organizer-dashboard-card">
          <h3>Total Revenue</h3>
          <p>₹{totalRevenue.toLocaleString('en-IN')}</p>
        </div>

      </section>

      <section className="organizer-dashboard-actions">
        <h2>Event Management</h2>

        <button onClick={() => navigate('/organizer/add-event')}>
          + Create New Event
        </button>

        <button onClick={() => navigate('/organizer/events')}>
          Manage My Events
        </button>

        <button onClick={() => navigate('/organizer/attendees')}>
          Manage Attendees
        </button>

        <p>
          Manage your events, bookings, attendees and ticket sales
          from this dashboard.
        </p>
      </section>
    </main>
    </div>
  );
}

export default OrganizerDashboard;