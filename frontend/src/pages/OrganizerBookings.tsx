import { useEffect, useState } from 'react';
import OrganizerSidebar from '../components/OrganizerSidebar';
import '../styles/organizer-bookings.css';

interface Booking {
  bookingId?: string | number;
  id?: string | number;
  eventId?: number;
  eventTitle?: string;
  name?: string;
  userName?: string;
  attendeeName?: string;
  email?: string;
  userEmail?: string;
  quantity?: number;
  totalAmount?: number;
  paymentStatus?: string;
  paymentMethod?: string;
  transactionId?: string;
}

function OrganizerBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    const allBookings = JSON.parse(
      localStorage.getItem('myBookings') || '[]'
    );

    const organizerEvents = JSON.parse(
      localStorage.getItem('organizerEvents') || '[]'
    );

    const eventIds = organizerEvents.map(
      (event: { id: number }) => event.id
    );

    const filteredBookings = allBookings.filter(
      (booking: Booking) =>
        eventIds.includes(Number(booking.eventId))
    );

    setBookings(filteredBookings);
  }, []);

  const successfulBookings = bookings.filter(
    booking =>
      booking.paymentStatus?.toLowerCase() === 'successful'
  );

  const totalRevenue = successfulBookings.reduce(
    (total, booking) => total + Number(booking.totalAmount || 0),
    0
  );

  return (
    <div className="organizer-bookings-layout">
      <OrganizerSidebar />

      <main className="organizer-bookings-content">
        <h1>Bookings & Payments</h1>
        <p>Track ticket bookings and payment details.</p>

        <div className="booking-stats">
          <div className="booking-stat-card">
            <h3>Total Bookings</h3>
            <h2>{bookings.length}</h2>
          </div>

          <div className="booking-stat-card">
            <h3>Successful Payments</h3>
            <h2>{successfulBookings.length}</h2>
          </div>

          <div className="booking-stat-card">
            <h3>Total Revenue</h3>
            <h2>₹{totalRevenue}</h2>
          </div>
        </div>

        <div className="organizer-booking-table">
          <h2>Booking Details</h2>

          {bookings.length === 0 ? (
            <p className="no-bookings">
              No bookings found for your events yet.
            </p>
          ) : (
            <div className="booking-table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Attendee</th>
                    <th>Email</th>
                    <th>Event</th>
                    <th>Tickets</th>
                    <th>Amount</th>
                    <th>Payment Status</th>
                    <th>Transaction ID</th>
                  </tr>
                </thead>

                <tbody>
                  {bookings.map((booking, index) => (
                    <tr key={booking.bookingId || booking.id || index}>
                      <td>
                        {booking.attendeeName ||
                          booking.userName ||
                          booking.name ||
                          'Guest'}
                      </td>

                      <td>
                        {booking.userEmail ||
                          booking.email ||
                          'Not available'}
                      </td>

                      <td>{booking.eventTitle || 'Event'}</td>

                      <td>{booking.quantity || 1}</td>

                      <td>₹{booking.totalAmount || 0}</td>

                      <td>{booking.paymentStatus || 'Pending'}</td>

                      <td>{booking.transactionId || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default OrganizerBookings;