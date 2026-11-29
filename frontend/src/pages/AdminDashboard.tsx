import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

function AdminDashboard() {
  const navigate = useNavigate();
  

  const [totalEvents, setTotalEvents] = useState(0);
  const [totalBookings,setTotalBookings]= useState(0);
  const [totalRevenue,setTotalRevenue]= useState(0);

  useEffect(() => {
    const events = JSON.parse(
      localStorage.getItem('adminEvents') || '[]'
    );

    setTotalEvents(events.length);
    const bookings = JSON.parse(
      localStorage.getItem('myBookings') || '[]'
    );

   // Remove duplicate booking records
const uniqueBookings = Array.from(
  new Map(
    bookings.map((booking: any) => [
      booking.bookingId,
      booking
    ])
  ).values()
);

// Update total bookings
setTotalBookings(uniqueBookings.length);

// Calculate total revenue
const revenue = uniqueBookings.reduce(
  (sum: number, booking: any) => {
    return sum + Number(
      booking.totalPrice ??
      (Number(booking.ticketPrice || 0) *
       Number(booking.quantity || 1))
    );
  },
  0
);

setTotalRevenue(revenue);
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