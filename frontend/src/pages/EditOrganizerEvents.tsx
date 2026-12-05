import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import OrganizerSidebar from '../components/OrganizerSidebar';
import { getAuthToken } from '../utils/auth';
import '../styles/organizer-add-event.css';
import { API_BASE_URL } from '../config/env';

function EditOrganizerEvent() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState({
    title: '',
    category: '',
    eventDate: '',
    startTime: '',
    endTime: '',
    location: '',
    price: '',
    totalTickets: '',
    description: ''
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/events/${eventId}`);
        if (!response.ok) {
          throw new Error('Event not found');
        }

        const selectedEvent = await response.json();

        setEvent({
          title: selectedEvent.title || '',
          category: selectedEvent.category || '',
          eventDate: selectedEvent.event_date || '',
          startTime: selectedEvent.start_time || '',
          endTime: selectedEvent.end_time || '',
          location: selectedEvent.location || '',
          price: String(selectedEvent.price ?? 0),
          totalTickets: String(selectedEvent.total_tickets ?? 100),
          description: selectedEvent.description || ''
        });

        setLoading(false);
      } catch (error) {
        console.error('Error loading event:', error);
        alert('Event not found!');
        navigate('/organizer/events');
      }
    };

    loadEvent();
  }, [eventId, navigate]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setEvent({
      ...event,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/api/events/${eventId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: event.title.trim(),
          category: event.category.toLowerCase(),
          event_date: event.eventDate,
          start_time: event.startTime,
          end_time: event.endTime,
          location: event.location.trim(),
          price: Number(event.price),
          total_tickets: Number(event.totalTickets),
          description: event.description.trim(),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Unable to update event');
      }

      alert('Event updated successfully!');
      navigate('/organizer/events');
    } catch (error) {
      console.error('Error updating event:', error);
      alert(error instanceof Error ? error.message : 'Unable to update event. Please try again.');
    }
  };

  if (loading) {
    return <p>Loading event details...</p>;
  }

  return (
    <div className="organizer-add-event-layout">

      <OrganizerSidebar />

      <main className="organizer-add-event-content">

        <h1>Edit Event</h1>
        <p>Update your event information.</p>

        <form
          className="organizer-add-event-form"
          onSubmit={handleSubmit}
        >

          <label>Event Title</label>
          <input
            name="title"
            value={event.title}
            onChange={handleChange}
            required
          />

          <label>Event Category</label>
          <select
            name="category"
            value={event.category}
            onChange={handleChange}
            required
          >
            <option value="">Select Category</option>
            <option value="technology">Technology</option>
            <option value="music">Music</option>
            <option value="education">Education</option>
            <option value="arts">Arts</option>
            <option value="business">Business</option>
            <option value="workshops">Workshops</option>
            <option value="conferences">Conferences</option>
            <option value="concerts">Concerts</option>
            <option value="sports">Sports</option>
            <option value="cultural events">Cultural Events</option>
            <option value="seminars">Seminars</option>
          </select>

          <label>Event Date</label>
          <input
            type="date"
            name="eventDate"
            value={event.eventDate}
            onChange={handleChange}
            required
          />

          <div className="organizer-time-row">
            <div>
              <label>Start Time</label>
              <input
                type="time"
                name="startTime"
                value={event.startTime}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>End Time</label>
              <input
                type="time"
                name="endTime"
                value={event.endTime}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <label>Event Location</label>
          <input
            name="location"
            value={event.location}
            onChange={handleChange}
            required
          />

          <label>Ticket Price (₹)</label>
          <input
            type="number"
            name="price"
            value={event.price}
            onChange={handleChange}
            min="0"
            required
          />

          <label>Total Tickets</label>
          <input
            type="number"
            name="totalTickets"
            value={event.totalTickets}
            onChange={handleChange}
            min="1"
            required
          />

          <label>Event Description</label>
          <textarea
            name="description"
            value={event.description}
            onChange={handleChange}
            rows={5}
            required
          />

          <button type="submit">
            Save Changes
          </button>

          <button
            type="button"
            className="organizer-cancel-btn"
            onClick={() => navigate('/organizer/events')}
          >
            Cancel
          </button>

        </form>

      </main>
    </div>
  );
}

export default EditOrganizerEvent;