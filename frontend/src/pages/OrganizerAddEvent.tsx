import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import OrganizerSidebar from '../components/OrganizerSidebar';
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
      const existingEvents = JSON.parse(
        localStorage.getItem('organizerEvents') || '[]'
      );

      if (!Array.isArray(existingEvents)) {
        alert('Unable to load existing events.');
        return;
      }

      const newEvent = {
        id: Date.now(),
        ...event,
        price: Number(event.price),
        totalTickets: Number(event.totalTickets),
        organizerEmail: localStorage.getItem('organizerEmail') || '',
        status: 'Published',
        createdAt: new Date().toISOString()
      };

      existingEvents.push(newEvent);

      localStorage.setItem(
        'organizerEvents',
        JSON.stringify(existingEvents)
      );

      alert('Your event has been created successfully!');

      navigate('/organizer/events');

    } catch (error) {
      console.error('Error creating event:', error);
      alert('Unable to create event. Please try again.');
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

          <button type="submit">
            Create Event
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