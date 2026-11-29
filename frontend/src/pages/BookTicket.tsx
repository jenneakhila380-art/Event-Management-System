import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { INITIAL_EVENTS } from '../data/mockEvents';
import { EventItem } from '../types/event';
import { getAuthUser } from '../utils/auth';
import '../styles/booking.css';

function BookTicket() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const currentUser = getAuthUser();

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setEmail(currentUser.email);
    }

    // Try fetching event from backend API first
    fetch(`http://localhost:5001/api/events/${eventId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found in DB');
        return res.json();
      })
      .then((data) => {
        setEvent(data);
        setLoading(false);
      })
      .catch(() => {
        const found = INITIAL_EVENTS.find((item) => String(item.id) === String(eventId));
        setEvent(found || null);
        setLoading(false);
      });
  }, [eventId]);

  if (loading) {
    return (
      <div className="booking-container" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <h2>Loading event details...</h2>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="booking-container">
        <h2>Event not found</h2>
        <button onClick={() => navigate('/events')}>
          Explore Events
        </button>
      </div>
    );
  }

  const ticketPrice = Number(event.price);
  const totalPrice = ticketPrice * quantity;

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const bookingPayload = {
      event_id: event.id,
      attendee_name: name.trim(),
      attendee_email: email.trim(),
      phone: phone.trim(),
      quantity,
      total_price: totalPrice,
      user_id: currentUser?.id || null
    };

    let confirmedBooking: any = null;

    try {
      const response = await fetch('http://localhost:5001/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingPayload)
      });

      if (response.ok) {
        const data = await response.json();
        confirmedBooking = {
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
          bookingDate: data.booking.created_at,
        };
      }
    } catch {
      // Fallback: Continue offline gracefully
    }

    if (!confirmedBooking) {
      confirmedBooking = {
        bookingId: Date.now(),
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
        bookingDate: new Date().toISOString(),
      };
    }

    // Keep localStorage in sync as well
    const existingBookings = JSON.parse(localStorage.getItem('myBookings') || '[]');
    existingBookings.unshift(confirmedBooking);
    localStorage.setItem('myBookings', JSON.stringify(existingBookings));

    setSubmitting(false);

    navigate('/booking-confirmation', {
      state: { booking: confirmedBooking },
    });
  };

  return (
    <div className="booking-container">
      <div className="booking-header">
        <h1>Book Your Ticket</h1>
        <p>Complete your details to reserve your seat.</p>
      </div>

      <div className="booking-content">
        <div className="booking-event-card">
          <h2>{event.title}</h2>

          <p>
            <strong>Date:</strong> {event.event_date}
          </p>

          <p>
            <strong>Location:</strong> {event.location}
          </p>

          <p>
            <strong>Category:</strong> {event.category}
          </p>

          <div className="ticket-price">
            {ticketPrice === 0 ? 'Free' : `₹${ticketPrice}`} <span>per ticket</span>
          </div>
        </div>

        <form className="booking-form" onSubmit={handleBooking}>
          <h2>Booking Details</h2>

          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            placeholder="Enter your phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />

          <label>Ticket Quantity</label>
          <input
            type="number"
            min="1"
            max="10"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            required
          />

          <div className="price-summary">
            <p>
              Total Amount: <span>{totalPrice === 0 ? 'Free' : `₹${totalPrice}`}</span>
            </p>
          </div>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Confirming...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default BookTicket;
