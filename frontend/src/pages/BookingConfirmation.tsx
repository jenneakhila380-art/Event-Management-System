import { useLocation, useNavigate, Link } from 'react-router-dom';

function BookingConfirmation() {
  const navigate = useNavigate();
  const location = useLocation();

  const booking = location.state?.booking;

  if (!booking) {
    return (
      <div className="pt-32 pb-20 min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
        <span className="material-symbols-outlined text-5xl text-outline mb-3">error_outline</span>
        <h2 className="text-xl font-bold text-on-surface">No booking details found</h2>
        <p className="text-sm text-on-surface-variant mt-1 mb-6">It looks like this session has expired or no ticket was booked.</p>
        <button
          onClick={() => navigate('/events')}
          className="px-6 py-2.5 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:opacity-90 transition-opacity"
        >
          Explore Events
        </button>
      </div>
    );
  }

  return (
    <div className="relative pt-28 pb-20 min-h-screen flex items-center justify-center px-4 sm:px-6">
      <div className="w-full max-w-lg rounded-3xl bg-surface-container/90 border border-outline/15 p-8 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-4xl">check_circle</span>
          </div>

          <span className="text-[11px] font-bold uppercase tracking-wider text-primary">Booking Confirmed</span>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-on-surface mt-1">
            You're All Set!
          </h1>
          <p className="text-xs text-on-surface-variant mt-1">
            Your pass has been secured and sent to your email.
          </p>
        </div>

        {/* Ticket receipt preview */}
        <div className="mt-6 p-5 rounded-2xl bg-surface-container-lowest/80 border border-outline/10 space-y-3">
          <div className="flex items-start justify-between gap-3 border-b border-outline/10 pb-3">
            <div>
              <span className="text-[10px] uppercase font-semibold text-outline">Event</span>
              <h2 className="font-display font-bold text-base text-on-surface">{booking.eventTitle}</h2>
            </div>
            <span className="font-mono text-xs text-primary px-2 py-0.5 rounded bg-primary/10">
              #{booking.bookingId}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs text-on-surface-variant">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-sm text-primary">calendar_today</span>
              <span>{booking.eventDate}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-sm text-secondary">location_on</span>
              <span className="truncate">{booking.eventLocation}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-sm text-outline">group</span>
              <span>{booking.quantity} {booking.quantity > 1 ? 'tickets' : 'ticket'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-sm text-tertiary">payments</span>
              <span className="font-bold text-on-surface">₹{booking.totalPrice}</span>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-6 space-y-3">
          <button
            onClick={() => navigate('/my-bookings')}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-bold text-sm shadow-lg hover:opacity-95 transition-all"
          >
            View My Bookings
          </button>

          <Link
            to="/events"
            className="w-full py-3 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-semibold text-xs flex items-center justify-center gap-2 transition-colors border border-outline/10"
          >
            <span>Explore More Events</span>
            <span className="material-symbols-outlined text-xs">arrow_forward</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default BookingConfirmation;