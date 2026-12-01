import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import OrganizerSidebar from '../components/OrganizerSidebar';
import { getAuthToken, getAuthUser } from '../utils/auth';
import '../styles/organizer-add-event.css';

function OrganizerAddEvent() {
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
  const [submitting, setSubmitting] = useState(false);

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
    setSubmitting(true);

    try {
      const token = getAuthToken();
      const user = getAuthUser();

      const response = await fetch('http://localhost:5001/api/events', {
        method: 'POST',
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
          status: 'Published',
          description: event.description.trim(),
          created_by: user?.id || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to create event.');
      }

      alert('Your event has been created successfully!');
      navigate('/organizer/events');
    } catch (error) {
      console.error('Error creating event:', error);
      alert(error instanceof Error ? error.message : 'Unable to create event. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="organizer-add-event-layout">

      <OrganizerSidebar />

      <main className="organizer-add-event-content">

        <h1>Create New Event</h1>
        <p>Add the details of the event you want to organize.</p>

        <form className="organizer-add-event-form" onSubmit={handleSubmit}>

          <label>Event Title</label>
          <input
            name="title"
            value={event.title}
            onChange={handleChange}
            placeholder="Enter event title"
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
            min={new Date().toISOString().split('T')[0]}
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
            placeholder="Enter venue or city"
            required
          />

          <label>Ticket Price (₹)</label>
          <input
            type="number"
            name="price"
            value={event.price}
            onChange={handleChange}
            min="0"
            placeholder="Enter ticket price"
            required
          />

          <label>Total Tickets</label>
          <input
            type="number"
            name="totalTickets"
            value={event.totalTickets}
            onChange={handleChange}
            min="1"
            placeholder="Enter ticket quantity"
            required
          />

          <label>Event Description</label>
          <textarea
            name="description"
            value={event.description}
            onChange={handleChange}
            rows={5}
            placeholder="Describe your event..."
            required
          />

          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Event'}
          </button>

          <button
            type="button"
            className="organizer-cancel-btn"
            onClick={() => navigate('/organizer/dashboard')}
          >
            Cancel
          </button>

        </form>

      </main>
    </div>
  );
}

export default OrganizerAddEvent;