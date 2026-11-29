import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { INITIAL_EVENTS } from '../data/mockEvents';
import { EventItem } from '../types/event';

function EventDetails() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

          <button
            className="book-ticket-btn"
            onClick={() => navigate(`/book-ticket/${event.id}`)}
          >
            Book Ticket
          </button>
        </div>
      </section>
    </div>
  );
}

export default EventDetails;
