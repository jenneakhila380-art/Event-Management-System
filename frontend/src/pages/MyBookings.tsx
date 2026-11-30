import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getAuthUser } from '../utils/auth';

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
    } catch {}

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
    } catch {}

    const updated = bookings.filter((b) => b.bookingId !== bookingId);
    setBookings(updated);
    localStorage.setItem('myBookings', JSON.stringify(updated));
  };

  return (
    <div className="relative pt-28 pb-20 min-h-screen">
      <div className="max-w-5xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 pb-6 border-b border-outline/15">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-primary">My Reservations</span>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-on-surface mt-1">
              My <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Event Passes</span>
            </h1>
            <p className="text-xs text-on-surface-variant mt-1">
              View your confirmed tickets, event dates, and reservation passes.
            </p>
          </div>

          <Link
            to="/events"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline/15 text-xs font-semibold transition-colors text-on-surface"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            <span>Discover More Events</span>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-20 text-on-surface-variant">
            <span className="material-symbols-outlined text-3xl text-primary animate-spin mb-2">progress_activity</span>
            <p className="text-xs">Loading your event passes...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-24 rounded-3xl bg-surface-container/50 border border-outline/15">
            <span className="material-symbols-outlined text-5xl text-outline mb-3">confirmation_number</span>
            <h2 className="font-display font-bold text-xl text-on-surface">No Bookings Yet</h2>
            <p className="text-xs text-on-surface-variant max-w-sm mx-auto mt-2 mb-6">
              You haven't reserved any tickets yet. Explore upcoming festivals, conferences, and workshops to get started!
            </p>
            <button
              onClick={() => navigate('/events')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-bold text-xs shadow-lg hover:scale-105 transition-transform"
            >
              Explore Events Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bookings.map((booking) => (
              <div
                key={booking.bookingId}
                className="rounded-3xl bg-surface-container/80 border border-outline/15 p-6 backdrop-blur-xl shadow-xl flex flex-col justify-between hover:border-primary/40 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-bold text-[11px] border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      CONFIRMED PASS
                    </span>
                    <span className="text-[11px] font-mono text-outline">#{booking.bookingId}</span>
                  </div>

                  <h3 className="font-display font-bold text-xl text-on-surface">{booking.eventTitle}</h3>

                  <div className="mt-4 space-y-2 text-xs text-on-surface-variant">
                    <p className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm text-primary">calendar_today</span>
                      <span>{booking.eventDate}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm text-secondary">location_on</span>
                      <span>{booking.eventLocation}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm text-outline">badge</span>
                      <span>{booking.attendeeName} ({booking.quantity} {booking.quantity > 1 ? 'tickets' : 'ticket'})</span>
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-outline/15 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-outline uppercase font-semibold">Total Paid</span>
                    <p className="text-base font-bold text-tertiary">
                      {booking.totalPrice === 0 ? 'Free' : `₹${booking.totalPrice}`}
                    </p>
                  </div>

                  <button
                    onClick={() => handleCancelBooking(booking.bookingId)}
                    className="px-3.5 py-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-semibold transition-colors"
                  >
                    Cancel Pass
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyBookings;
