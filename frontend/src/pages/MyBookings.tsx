import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getAuthUser, getAuthToken, isAuthenticatedUser } from '../utils/auth';
import { QRCodeSVG } from 'qrcode.react';
import { API_BASE_URL } from '../config/env';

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
  paymentStatus?: string;
  cancellationStatus?: string;
  cancellationReason?: string;
  refundStatus?: string;
  refundAmount?: number;
  cancellationRequestedAt?: string;
  cancelledAt?: string;
}

function MyBookings() {
  const navigate = useNavigate();
  const currentUser = getAuthUser();
  const loggedIn = isAuthenticatedUser();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Booking | null>(null);

  const fetchBookings = async () => {
    setLoading(true);

    try {
      const token = getAuthToken();

      const response = await fetch(
        `${API_BASE_URL}/api/registrations/my-bookings`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      if (response.ok) {
        const data = await response.json();

        if (data.bookings && Array.isArray(data.bookings)) {
          const apiBookings: Booking[] = data.bookings.map((b: any) => ({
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
            paymentStatus: b.paymentStatus,
            cancellationStatus: b.cancellationStatus || 'Active',
            cancellationReason: b.cancellationReason,
            cancellationRequestedAt: b.cancellationRequestedAt,
            cancelledAt: b.cancelledAt,
            refundStatus: b.refundStatus || 'Not Requested',
            refundAmount: Number(b.refundAmount || 0),
          }));

          setBookings(apiBookings);
        } else {
          setBookings([]);
        }
      } else {
        setBookings([]);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loggedIn) {
      navigate('/login', {
        replace: true,
        state: {
          from: '/my-bookings',
          message: 'Please log in with your account to view your event passes.',
        },
      });
      return;
    }

    fetchBookings();
  }, [loggedIn, currentUser?.email]);

  const handleCancelBooking = async (bookingId: number) => {
    const reason = window.prompt(
      'Please enter a reason for cancellation:'
    );

    if (reason === null) return;

    if (!reason.trim()) {
      alert('Please enter a cancellation reason.');
      return;
    }

    if (!window.confirm('Are you sure you want to request cancellation?')) {
      return;
    }

    try {
      const token = getAuthToken();

      const response = await fetch(
        `${API_BASE_URL}/api/registrations/${bookingId}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ reason: reason.trim() }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || 'Could not cancel booking.');
        return;
      }

      alert(data.message);
      setSelectedTicket(null);
      await fetchBookings();
    } catch (error) {
      console.error('Cancellation error:', error);
      alert('Unable to reach server to cancel booking.');
    }
  };

  if (!loggedIn) {
    return null;
  }

  return (
    <div className="relative pt-28 pb-20 min-h-screen">
      <div className="max-w-5xl mx-auto px-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 pb-6 border-b border-outline/15">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              My Reservations
            </span>

            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-on-surface mt-1">
              My{' '}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Event Passes
              </span>
            </h1>

            <p className="text-xs text-on-surface-variant mt-1">
              View your tickets, event details, cancellation and refund status.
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

        {/* Loading */}
        {loading ? (
          <div className="text-center py-20 text-on-surface-variant">
            <span className="material-symbols-outlined text-3xl text-primary animate-spin mb-2">
              progress_activity
            </span>
            <p className="text-xs">Loading your event passes...</p>
          </div>

        ) : bookings.length === 0 ? (

          /* Empty State */
          <div className="text-center py-24 rounded-3xl bg-surface-container/50 border border-outline/15">
            <span className="material-symbols-outlined text-5xl text-outline mb-3">
              confirmation_number
            </span>

            <h2 className="font-display font-bold text-xl text-on-surface">
              No Bookings Yet
            </h2>

            <p className="text-xs text-on-surface-variant max-w-sm mx-auto mt-2 mb-6">
              You haven't reserved any tickets yet. Explore upcoming festivals,
              conferences, and workshops to get started!
            </p>

            <button
              onClick={() => navigate('/events')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-bold text-xs shadow-lg hover:scale-105 transition-transform"
            >
              Explore Events Now
            </button>
          </div>

        ) : (

          /* Booking Cards */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bookings.map((booking) => {
              const cancellationStatus =
                booking.cancellationStatus || 'Active';

              const isActive = cancellationStatus === 'Active';
              const isRequested = cancellationStatus === 'Requested';
              const isCancelled = cancellationStatus === 'Cancelled';

              return (
                <div
                  key={booking.bookingId}
                  className="rounded-3xl bg-surface-container/80 border border-outline/15 p-6 backdrop-blur-xl shadow-xl flex flex-col justify-between hover:border-primary/40 transition-all"
                >
                  <div>
                    {/* Status Badge */}
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold text-[11px] border ${
                          isCancelled
                            ? 'bg-red-500/10 text-red-400 border-red-500/20'
                            : isRequested
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {isCancelled
                          ? 'CANCELLED'
                          : isRequested
                          ? 'CANCELLATION PENDING'
                          : 'CONFIRMED PASS'}
                      </span>

                      <span className="text-[11px] font-mono text-outline">
                        #{booking.bookingId}
                      </span>
                    </div>

                    {/* Event Details */}
                    <h3 className="font-display font-bold text-xl text-on-surface">
                      {booking.eventTitle}
                    </h3>

                    <div className="mt-4 space-y-2 text-xs text-on-surface-variant">
                      <p className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm text-primary">
                          calendar_today
                        </span>
                        <span>{booking.eventDate}</span>
                      </p>

                      <p className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm text-secondary">
                          location_on
                        </span>
                        <span>{booking.eventLocation}</span>
                      </p>

                      <p className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm text-outline">
                          badge
                        </span>
                        <span>
                          {booking.attendeeName} ({booking.quantity}{' '}
                          {booking.quantity > 1 ? 'tickets' : 'ticket'})
                        </span>
                      </p>
                    </div>

                    {/* Cancellation and Refund Information */}
                    {!isActive && (
                      <div className="mt-4 p-3 rounded-xl bg-surface-container-high border border-outline/10 space-y-2">
                        <p className="text-xs font-semibold text-on-surface">
                          Cancellation Status:{' '}
                          <span className={
                            isCancelled ? 'text-red-400' : 'text-amber-400'
                          }>
                            {cancellationStatus}
                          </span>
                        </p>

                        {booking.cancellationReason && (
                          <p className="text-xs text-on-surface-variant">
                            Reason: {booking.cancellationReason}
                          </p>
                        )}

                        <p className="text-xs text-on-surface-variant">
                          Refund Status:{' '}
                          <strong>{booking.refundStatus || 'Not Requested'}</strong>
                        </p>

                        {Number(booking.refundAmount) > 0 && (
                          <p className="text-xs text-on-surface-variant">
                            Refund Amount:{' '}
                            <strong className="text-tertiary">
                              ₹{booking.refundAmount}
                            </strong>
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Price and Actions */}
                  <div className="mt-6 pt-4 border-t border-outline/15 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] text-outline uppercase font-semibold">
                        Total Amount
                      </span>

                      <p className="text-base font-bold text-tertiary">
                        {booking.totalPrice === 0
                          ? 'Free'
                          : `₹${booking.totalPrice}`}
                      </p>
                    </div>

                    {isActive && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedTicket(booking)}
                          className="px-3.5 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">
                            qr_code
                          </span>
                          <span>View Pass</span>
                        </button>

                        <button
                          onClick={() => handleCancelBooking(booking.bookingId)}
                          className="px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    {isRequested && (
                      <span className="text-xs text-amber-400 font-semibold">
                        Awaiting approval
                      </span>
                    )}

                    {isCancelled && (
                      <span className="text-xs text-red-400 font-semibold">
                        Booking cancelled
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal: View & Print Ticket Pass */}
        {selectedTicket && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-3xl bg-surface-container p-6 sm:p-8 border border-outline/20 shadow-2xl relative">

              <div className="flex items-center justify-between pb-4 border-b border-outline/15">
                <div>
                  <span className="text-[10px] font-bold uppercase text-primary">
                    Admission Ticket
                  </span>

                  <h3 className="font-display font-bold text-xl text-on-surface">
                    {selectedTicket.eventTitle}
                  </h3>
                </div>

                <button
                  onClick={() => setSelectedTicket(null)}
                  className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-base">
                    close
                  </span>
                </button>
              </div>

              <div className="py-5 space-y-3 text-xs text-on-surface-variant">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] text-outline uppercase">
                      Date
                    </span>
                    <p className="font-semibold text-on-surface">
                      {selectedTicket.eventDate}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] text-outline uppercase">
                      Location
                    </span>
                    <p className="font-semibold text-on-surface">
                      {selectedTicket.eventLocation}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] text-outline uppercase">
                      Attendee
                    </span>
                    <p className="font-semibold text-on-surface">
                      {selectedTicket.attendeeName}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] text-outline uppercase">
                      Pass Reference
                    </span>
                    <p className="font-mono font-bold text-primary">
                      #{selectedTicket.bookingId}
                    </p>
                  </div>
                </div>

                {/* QR Code */}
                <div className="mt-4 p-4 rounded-2xl bg-white text-gray-900 flex items-center gap-4">
                  <div className="p-2 bg-white rounded-xl border border-gray-200 shrink-0">
                    <QRCodeSVG
                      value={JSON.stringify({
                        id: selectedTicket.bookingId,
                        event: selectedTicket.eventTitle,
                        email: selectedTicket.attendeeEmail,
                      })}
                      size={100}
                    />
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-emerald-600 uppercase flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">
                        verified
                      </span>
                      Gate Verification Ready
                    </span>

                    <p className="text-xs text-gray-700 mt-1">
                      Scan this QR code at the entrance turnstile or desk.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-outline/15 flex items-center gap-3">
                <button
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 rounded-xl bg-primary text-on-primary font-semibold text-xs flex items-center justify-center gap-2 hover:opacity-90"
                >
                  <span className="material-symbols-outlined text-sm">
                    print
                  </span>
                  <span>Print Ticket</span>
                </button>

                <button
                  onClick={() => setSelectedTicket(null)}
                  className="px-4 py-2.5 rounded-xl bg-surface-container-high text-on-surface text-xs font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyBookings;