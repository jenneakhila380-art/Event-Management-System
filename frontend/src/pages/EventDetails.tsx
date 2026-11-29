import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { INITIAL_EVENTS } from '../data/mockEvents';
import { EventItem } from '../types/event';
import { getAuthUser } from '../utils/auth';

function EventDetails() {
  const { eventId } = useParams();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [bookingError, setBookingError] = useState('');

  const currentUser = getAuthUser();

  useEffect(() => {
    // Set default name/email if user is logged in
    if (currentUser) {
      setAttendeeName(currentUser.name);
      setAttendeeEmail(currentUser.email);
    }

    // Try fetching from backend API first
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
        // Fallback to local mock array
        const found = INITIAL_EVENTS.find((item) => item.id === Number(eventId));
        setEvent(found || null);
        setLoading(false);
      });
  }, [eventId]);

  const handleBookTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError('');

    if (!attendeeName.trim() || !attendeeEmail.trim()) {
      setBookingError('Please provide your name and email');
      return;
    }

    setBookingLoading(true);

    try {
      const response = await fetch(`http://localhost:5001/api/events/${eventId}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          attendee_name: attendeeName.trim(),
          attendee_email: attendeeEmail.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to register');
      }

      setBookingSuccess(true);
      setShowModal(false);
    } catch (err: any) {
      setBookingError(err.message || 'Registration failed. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="event-details-page" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <h2>Loading event details...</h2>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="event-details-page" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <h2>Event not found</h2>
        <p>Please select an event from Explore Events.</p>
        <Link to="/events" className="primary-btn" style={{ marginTop: '20px', display: 'inline-block' }}>
          Back to Explore
        </Link>
      </div>
    );
  }

  return (
    <div className="event-details-page">
      <section className="event-details-banner">
        <span className="event-category">
          {event.category.toUpperCase()}
        </span>

        <h1>{event.title}</h1>
        <p>{event.description}</p>
      </section>

      <section className="event-details-content">
        <div className="event-about">
          <h2>About This Event</h2>
          <p>{event.description}</p>
          <div style={{ marginTop: '30px' }}>
            <Link to="/events" style={{ color: '#c084fc', textDecoration: 'none' }}>
              ← Back to all events
            </Link>
          </div>
        </div>

        <div className="event-booking-card">
          <h2>Event Information</h2>

          <p><strong>Date:</strong> {event.event_date}</p>
          <p><strong>Location:</strong> {event.location}</p>
          <p>
            <strong>Price:</strong>{' '}
            {Number(event.price) === 0 ? 'Free' : `₹${event.price}`}
          </p>

          {bookingSuccess ? (
            <div style={{
              background: 'rgba(34, 197, 94, 0.15)',
              border: '1px solid rgba(34, 197, 94, 0.4)',
              color: '#4ade80',
              padding: '14px',
              borderRadius: '8px',
              marginTop: '15px',
              textAlign: 'center'
            }}>
              <strong>🎉 You are registered!</strong>
              <p style={{ margin: '6px 0 0', fontSize: '13px' }}>A confirmation was saved for {attendeeEmail}.</p>
            </div>
          ) : (
            <button
              className="book-ticket-btn"
              onClick={() => setShowModal(true)}
            >
              Book Ticket
            </button>
          )}
        </div>
      </section>

      {/* Booking Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: '#111629',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '16px',
            padding: '30px',
            maxWidth: '440px',
            width: '100%',
            color: '#f8fafc',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)'
          }}>
            <h2 style={{ fontSize: '22px', marginBottom: '8px' }}>Book Your Ticket</h2>
            <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '20px' }}>
              Confirm your registration for <strong>{event.title}</strong>
            </p>

            {bookingError && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.15)',
                color: '#f87171',
                padding: '8px 12px',
                borderRadius: '6px',
                fontSize: '13px',
                marginBottom: '14px'
              }}>
                {bookingError}
              </div>
            )}

            <form onSubmit={handleBookTicket}>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', color: '#cbd5e1' }}>
                Your Name
              </label>
              <input
                type="text"
                placeholder="Full Name"
                value={attendeeName}
                onChange={(e) => setAttendeeName(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: '#080b18',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  marginBottom: '14px',
                  fontSize: '14px'
                }}
              />

              <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', color: '#cbd5e1' }}>
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={attendeeEmail}
                onChange={(e) => setAttendeeEmail(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: '#080b18',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  marginBottom: '20px',
                  fontSize: '14px'
                }}
              />

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    background: 'transparent',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    color: '#9ca3af',
                    padding: '10px 16px',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingLoading}
                  style={{
                    background: 'linear-gradient(135deg, #8b5cf6, #c084fc)',
                    border: 'none',
                    color: '#fff',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {bookingLoading ? 'Confirming...' : 'Confirm Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventDetails;
