import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import OrganizerSidebar from '../components/OrganizerSidebar';
import '../styles/organizer-add-event.css';

interface EventItem {
  id: number;
  title: string;
  category: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  location: string;
  price: number;
  totalTickets: number;
  description: string;
  status: string;
  [key: string]: unknown;
}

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
    try {
      const savedEvents = JSON.parse(
        localStorage.getItem('organizerEvents') || '[]'
      );

      const selectedEvent = savedEvents.find(
        (item: EventItem) => item.id === Number(eventId)
      );

      if (!selectedEvent) {
        alert('Event not found!');
        navigate('/organizer/events');
        return;
      }

      setEvent({
        title: selectedEvent.title,
        category: selectedEvent.category,
        eventDate: selectedEvent.eventDate,
        startTime: selectedEvent.startTime,
        endTime: selectedEvent.endTime,
        location: selectedEvent.location,
        price: String(selectedEvent.price),
        totalTickets: String(selectedEvent.totalTickets),
        description: selectedEvent.description
      });

      setLoading(false);

    } catch (error) {
      console.error('Error loading event:', error);
      alert('Unable to load event.');
      navigate('/organizer/events');
    }
  }, [eventId, navigate]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setEvent({
      ...event,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const savedEvents: EventItem[] = JSON.parse(
        localStorage.getItem('organizerEvents') || '[]'
      );

      const updatedEvents = savedEvents.map((item) =>
        item.id === Number(eventId)
          ? {
              ...item,
              ...event,
              price: Number(event.price),
              totalTickets: Number(event.totalTickets)
            }
          : item
      );

      localStorage.setItem(
        'organizerEvents',
        JSON.stringify(updatedEvents)
      );

      alert('Event updated successfully!');
      navigate('/organizer/events');

    } catch (error) {
      console.error('Error updating event:', error);
      alert('Unable to update event. Please try again.');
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
            <option value="Workshops">Workshops</option>
            <option value="Conferences">Conferences</option>
            <option value="Concerts">Concerts</option>
            <option value="Sports">Sports</option>
            <option value="Cultural Events">Cultural Events</option>
            <option value="Seminars">Seminars</option>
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