import { useLocation, useNavigate, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';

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

  const handlePrint = () => {
    window.print();
  };

  const qrValue = JSON.stringify({
    ref: booking.bookingId,
    event: booking.eventTitle,
    attendee: booking.attendeeEmail,
    qty: booking.quantity,
  });

  return (
    <div className="relative pt-28 pb-20 min-h-screen flex items-center justify-center px-4 sm:px-6">
      {/* Print Specific CSS */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-ticket, #printable-ticket * {
            visibility: visible;
          }
          #printable-ticket {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
            border: 2px solid #000 !important;
            box-shadow: none !important;
            padding: 30px !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="w-full max-w-xl space-y-6">
        {/* Success Header Notification */}
        <div className="text-center no-print">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3 shadow-lg">
            <span className="material-symbols-outlined text-4xl">check_circle</span>
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-primary">Booking Verified</span>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-on-surface mt-0.5">
            You're All Set!
          </h1>
          <p className="text-xs text-on-surface-variant mt-1">
            Your admission pass is ready. Show the QR code or print your pass below.
          </p>
        </div>

        {/* Printable Ticket Pass Container */}
        <div
          id="printable-ticket"
          className="rounded-3xl bg-surface-container/95 border border-outline/20 p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden"
        >
          {/* Top Branding & Pass ID */}
          <div className="flex items-start justify-between gap-4 border-b border-outline/15 pb-4">
            <div>
              <div className="flex items-center gap-1.5 text-primary text-xs font-bold uppercase tracking-wider">
                <span className="material-symbols-outlined text-sm">confirmation_number</span>
                <span>Official Admission Pass</span>
              </div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-on-surface mt-1">
                {booking.eventTitle}
              </h2>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-outline uppercase font-semibold">Pass Number</span>
              <p className="font-mono text-sm font-bold text-primary">#{booking.bookingId}</p>
            </div>
          </div>

          {/* Ticket Information Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 my-6 text-xs">
            <div>
              <span className="text-[10px] text-outline uppercase font-semibold">Date</span>
              <p className="font-medium text-on-surface mt-0.5 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs text-primary">calendar_today</span>
                <span>{booking.eventDate}</span>
              </p>
            </div>

            <div>
              <span className="text-[10px] text-outline uppercase font-semibold">Location</span>
              <p className="font-medium text-on-surface mt-0.5 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs text-secondary">location_on</span>
                <span className="truncate">{booking.eventLocation}</span>
              </p>
            </div>

            <div>
              <span className="text-[10px] text-outline uppercase font-semibold">Tickets Reserved</span>
              <p className="font-medium text-on-surface mt-0.5 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs text-outline">group</span>
                <span>{booking.quantity} {booking.quantity > 1 ? 'Admissions' : 'Admission'}</span>
              </p>
            </div>

            <div>
              <span className="text-[10px] text-outline uppercase font-semibold">Attendee Name</span>
              <p className="font-medium text-on-surface mt-0.5 truncate">{booking.attendeeName}</p>
            </div>

            <div>
              <span className="text-[10px] text-outline uppercase font-semibold">Email</span>
              <p className="font-medium text-on-surface mt-0.5 truncate">{booking.attendeeEmail}</p>
            </div>

            <div>
              <span className="text-[10px] text-outline uppercase font-semibold">Total Paid</span>
              <p className="font-bold text-tertiary mt-0.5">
                {Number(booking.totalPrice) === 0 ? 'Free' : `₹${booking.totalPrice}`}
              </p>
            </div>
          </div>

          {/* Perforated Divider */}
          <div className="relative my-6">
            <div className="border-t-2 border-dashed border-outline/20 w-full" />
            <div className="absolute -left-10 -top-3 w-6 h-6 rounded-full bg-background" />
            <div className="absolute -right-10 -top-3 w-6 h-6 rounded-full bg-background" />
          </div>

          {/* QR Code Validation Box */}
          <div className="p-4 rounded-2xl bg-white text-gray-900 flex flex-col sm:flex-row items-center gap-5 shadow-inner">
            <div className="p-2.5 bg-white rounded-xl border border-gray-200 shrink-0">
              <QRCodeSVG
                value={qrValue}
                size={110}
                level="M"
                includeMargin={false}
              />
            </div>
            <div className="space-y-1 text-center sm:text-left">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                <span className="material-symbols-outlined text-xs">verified</span>
                Verified Digital Gate Pass
              </span>
              <p className="text-xs text-gray-700 font-medium pt-1">
                Scan this QR code at the entrance gate scanner for fast direct check-in.
              </p>
              <p className="text-[11px] font-mono text-gray-500">
                REF: {booking.bookingId} • STATUS: CONFIRMED
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons (Hidden on Print) */}
        <div className="space-y-3 no-print">
          <button
            onClick={handlePrint}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-bold text-sm shadow-[0_0_20px_rgba(160,120,255,0.4)] hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">download</span>
            <span>Download & Print Ticket Pass</span>
          </button>

          <button
            onClick={() => navigate('/my-bookings')}
            className="w-full py-3 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold text-xs flex items-center justify-center gap-2 transition-colors border border-outline/15 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">confirmation_number</span>
            <span>View All My Bookings</span>
          </button>

          <Link
            to="/events"
            className="w-full py-3 rounded-xl bg-transparent hover:bg-surface-container/50 text-on-surface-variant hover:text-on-surface font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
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
