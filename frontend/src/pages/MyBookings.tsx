import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuthUser } from '../utils/auth';
import '../styles/booking.css';

interface Booking {
  bookingId: number;
  eventId: number;
  eventTitle: string;
  eventDate: string;
  eventLocation: string;
  ticketPrice: number;
  quantity: number;
  totalPrice: number;
  attendeeName: string;
  attendeeEmail: string;
  phone?: string;
  bookingDate: string;
}

function MyBookings() {
  const navigate = useNavigate();
  const currentUser = getAuthUser();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    setLoading(true);
    let apiBookings: Booking[] = [];

    try {
      const emailParam = currentUser?.email ? `?email=${encodeURIComponent(currentUser.email)}` : '';
      const response = await fetch(`http://localhost:5001/api/registrations/my-bookings${emailParam}`);

      if (response.ok) {
        const data = await response.json();
        if (data.bookings && Array.isArray(data.bookings)) {
          apiBookings = data.bookings.map((b: any) => ({
            bookingId: b.bookingId,
            eventId: b.eventId,
            eventTitle: b.eventTitle,
            eventDate: b.eventDate,
            eventLocation: b.eventLocation,
            ticketPrice: Number(b.ticketPrice),
            quantity: b.quantity || 1,
            totalPrice: Number(b.totalPrice),
            attendeeName: b.attendeeName,
            attendeeEmail: b.attendeeEmail,
            phone: b.phone,
            bookingDate: b.bookingDate,
          }));
        }
      }
    } catch {
      // Offline fallback
    }

    // Merge with localStorage bookings to avoid losing anything
    const localBookings: Booking[] = JSON.parse(localStorage.getItem('myBookings') || '[]');

    const combinedMap = new Map<number, Booking>();
    apiBookings.forEach((b) => combinedMap.set(b.bookingId, b));
    localBookings.forEach((b) => {
      if (!combinedMap.has(b.bookingId)) {
        combinedMap.set(b.bookingId, b);
      }
    });

    setBookings(Array.from(combinedMap.values()));
    setLoading(false);
  };

  useEffect(() => {
    fetchBookings();
  }, [currentUser?.email]);

  const handleCancelBooking = async (bookingId: number) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    try {
      await fetch(`http://localhost:5001/api/registrations/${bookingId}`, {
        method: 'DELETE',
      });
    } catch {
      // Local removal
    }

    const updated = bookings.filter((b) => b.bookingId !== bookingId);
    setBookings(updated);
    localStorage.setItem('myBookings', JSON.stringify(updated));
  };

  return (
    <div className="my-bookings-container">
      <div className="my-bookings-header">
        <h1>My Bookings</h1>
        <p>Manage your event tickets in one place.</p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#9ca3af' }}>
          <h2>Loading your bookings...</h2>
        </div>
      ) : bookings.length === 0 ? (
        <div className="no-bookings">
          <h2>No Bookings Yet</h2>
          <p>
            You haven't booked any events yet.
            Start exploring and find your next experience!
          </p>

          <button onClick={() => navigate('/events')}>
            Explore Events
          </button>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map((booking) => (
            <div key={booking.bookingId} className="booking-card">
              <div className="booking-card-header">
                <h2>{booking.eventTitle}</h2>
                <span className="booking-status">Confirmed</span>
              </div>

              <div className="booking-card-details">
                <p>
                  <strong>Date:</strong> {booking.eventDate}
                </p>

                <p>
                  <strong>Location:</strong> {booking.eventLocation}
                </p>

                <p>
                  <strong>Tickets:</strong> {booking.quantity}
                </p>

                <p>
                  <strong>Total Paid:</strong>{' '}
                  {booking.totalPrice === 0 ? 'Free' : `₹${booking.totalPrice}`}
                </p>

                <p>
                  <strong>Attendee:</strong> {booking.attendeeName} ({booking.attendeeEmail})
                </p>

                <p className="booking-id">
                  <strong>Booking ID:</strong> #{booking.bookingId}
                </p>
              </div>

              <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => handleCancelBooking(booking.bookingId)}
                  style={{
                    background: 'transparent',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    color: '#f87171',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  Cancel Booking
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookings;
