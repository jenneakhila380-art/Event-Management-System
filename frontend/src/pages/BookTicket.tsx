import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { EventItem } from '../types/event';
import { getAuthUser, getAuthToken, isAuthenticatedUser } from '../utils/auth';
import { API_BASE_URL } from '../config/env';

function BookTicket() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const currentUser = getAuthUser();
  const loggedIn = isAuthenticatedUser();

  useEffect(() => {
    if (!loggedIn) {
      navigate('/login', {
        replace: true,
        state: {
          from: `/book-ticket/${eventId}`,
          message: 'Please log in with your account to book tickets.',
        },
      });
      return;
    }

    if (currentUser) {
      setName(currentUser.name || '');
      setEmail(currentUser.email || '');
    }

    const fetchEvent = async () => {
      setLoading(true);
      setErrorMsg('');
      setEvent(null);

      try {
        if (!eventId || !/^\d+$/.test(eventId)) {
          throw new Error('Invalid event ID.');
        }

        const response = await fetch(
          `${API_BASE_URL}/api/events/${eventId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Event not found.');
        }

        // Backend response is { success: true, event: {...} }
        const eventData = data.event || data;

        if (!eventData || !eventData.id) {
          throw new Error('Event details could not be loaded.');
        }

        setEvent(eventData as EventItem);
      } catch (error) {
        console.error('Fetch event error:', error);

        setErrorMsg(
          error instanceof Error
            ? error.message
            : 'Unable to load event details.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [eventId, loggedIn, navigate]);

  if (!loggedIn) {
    return null;
  }

  if (loading) {
    return (
      <div className="pt-32 pb-20 text-center">
        <p className="text-on-surface-variant">
          Loading ticket booking...
        </p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="pt-32 pb-20 text-center">
        <h2 className="text-xl font-bold text-on-surface">
          Event Not Found
        </h2>

        <p className="text-on-surface-variant mt-2">
          {errorMsg || 'This event could not be found.'}
        </p>

        <Link
          to="/events"
          className="mt-4 inline-block text-primary"
        >
          ← Explore other events
        </Link>
      </div>
    );
  }

  const ticketPrice = Number(event.price);
  const totalPrice = ticketPrice * quantity;

  const handleBooking = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!loggedIn) {
      navigate('/login', {
        state: {
          from: `/book-ticket/${event.id}`,
          message: 'Please log in to book tickets.',
        },
      });
      return;
    }

    if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
      alert('Invalid ticket price.');
      return;
    }

    setSubmitting(true);

    const bookingPayload = {
      event_id: event.id,
      attendee_name: name.trim(),
      attendee_email: email.trim(),
      phone: phone.trim(),
      quantity,
      total_price: totalPrice,
    };

    try {
      const token = getAuthToken();

      if (!token) {
        throw new Error('Your login session has expired. Please log in again.');
      }

      const response = await fetch(
        `${API_BASE_URL}/api/registrations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(bookingPayload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Could not save booking.');
      }

      if (!data.booking?.id) {
        throw new Error('Booking response is missing booking details.');
      }

      const confirmedBooking = {
        bookingId: data.booking.id,
        eventId: event.id,
        eventTitle: event.title,
        eventDate: event.event_date,
        eventLocation: event.location,
        ticketPrice,
        quantity,
        totalPrice,
        attendeeName: name,
        attendeeEmail: email,
        attendeePhone: phone,
        paymentStatus:
          data.booking.paymentStatus ||
          (totalPrice === 0 ? 'Completed' : 'Pending'),
        paymentMethod:
          data.booking.paymentMethod ||
          (totalPrice === 0 ? 'Free' : null),
        transactionId: data.booking.transactionId || null,
        bookingDate: data.booking.created_at,
      };

      if (totalPrice > 0) {
        navigate('/payment', {
          state: { booking: confirmedBooking },
        });
      } else {
        navigate('/booking-confirmation', {
          state: { booking: confirmedBooking },
        });
      }
    } catch (error) {
      console.error('Booking failed:', error);

      alert(
        error instanceof Error
          ? error.message
          : 'Unable to complete booking.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative pt-28 pb-20 min-h-screen">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Ticket Checkout
          </span>

          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-on-surface mt-2">
            Secure Your{' '}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Event Ticket
            </span>
          </h1>

          <p className="text-xs text-on-surface-variant mt-2">
            Quick, simple registration with instant confirmation sent to your email.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">

          {/* Event Summary */}
          <div className="md:col-span-5 rounded-3xl bg-surface-container/80 border border-outline/15 p-6 backdrop-blur-xl shadow-xl flex flex-col justify-between">
            <div>
              <span className="px-3 py-1 rounded-full bg-surface-container-highest text-primary text-[11px] font-bold uppercase">
                {event.category}
              </span>

              <h2 className="font-display font-bold text-2xl text-on-surface mt-4">
                {event.title}
              </h2>

              <div className="mt-4 space-y-2 text-xs text-on-surface-variant">
                <p className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-primary">
                    calendar_today
                  </span>
                  <span>{event.event_date}</span>
                </p>

                <p className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-secondary">
                    location_on
                  </span>
                  <span>{event.location}</span>
                </p>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-outline/15">
              <span className="text-xs text-outline font-medium">
                Ticket Price
              </span>

              <div className="text-2xl font-bold text-primary mt-1">
                {ticketPrice === 0 ? 'Free' : `₹${ticketPrice}`}
                <span className="text-xs text-outline font-normal">
                  {' '}/ person
                </span>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="md:col-span-7 rounded-3xl bg-surface-container/90 border border-outline/15 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
            <h3 className="font-display font-bold text-lg text-on-surface mb-6">
              Attendee Information
            </h3>

            <form onSubmit={handleBooking} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-2">
                  Full Name
                </label>

                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-outline/20 text-sm text-on-surface focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-2">
                  Email Address
                </label>

                <input
                  type="email"
                  placeholder="e.g. john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-outline/20 text-sm text-on-surface focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-2">
                  Phone Number
                </label>

                <input
                  type="tel"
                  placeholder="e.g. +91 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-outline/20 text-sm text-on-surface focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              {(() => {
                const availableTickets =
                  event.total_tickets !== undefined && event.total_tickets !== null
                    ? Number(event.total_tickets)
                    : null;
                const isSoldOut = availableTickets !== null && availableTickets <= 0;
                const maxSelectable = availableTickets !== null ? Math.min(10, Math.max(1, availableTickets)) : 10;

                return (
                  <>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-xs font-semibold text-outline uppercase tracking-wider">
                          Number of Tickets
                        </label>
                        {availableTickets !== null && (
                          <span className={`text-xs font-semibold ${isSoldOut ? 'text-error' : 'text-outline'}`}>
                            {isSoldOut ? 'Sold Out' : `${availableTickets} seat${availableTickets === 1 ? '' : 's'} remaining`}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={isSoldOut}
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="w-10 h-10 rounded-xl bg-surface-container-high border border-outline/15 flex items-center justify-center text-lg font-bold hover:bg-surface-container-highest transition-colors text-on-surface disabled:opacity-50"
                        >
                          -
                        </button>

                        <span className="w-12 text-center font-display font-bold text-lg text-on-surface">
                          {quantity}
                        </span>

                        <button
                          type="button"
                          disabled={isSoldOut || quantity >= maxSelectable}
                          onClick={() => setQuantity(Math.min(maxSelectable, quantity + 1))}
                          className="w-10 h-10 rounded-xl bg-surface-container-high border border-outline/15 flex items-center justify-center text-lg font-bold hover:bg-surface-container-highest transition-colors text-on-surface disabled:opacity-50"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Total and Submit */}
                    <div className="pt-6 border-t border-outline/15 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-outline">
                          Total Amount:
                        </span>

                        <p className="text-xl font-bold text-tertiary">
                          {totalPrice === 0 ? 'Free' : `₹${totalPrice}`}
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={submitting || isSoldOut}
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-bold text-sm shadow-[0_0_20px_rgba(160,120,255,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
                      >
                        {isSoldOut
                          ? 'Sold Out'
                          : submitting
                          ? 'Processing...'
                          : totalPrice > 0
                          ? `Proceed to Payment (₹${totalPrice})`
                          : 'Confirm Reservation'}
                      </button>
                    </div>
                  </>
                );
              })()}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookTicket;