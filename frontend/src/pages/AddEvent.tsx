import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import '../styles/admin.css';

function AddEvent() {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const newEvent = {
      id: Date.now(),
      title,
      description,
      date,
      location,
      price: Number(price),
    };

    const existingEvents = JSON.parse(
      localStorage.getItem('adminEvents') || '[]'
    );

    existingEvents.push(newEvent);

    localStorage.setItem(
      'adminEvents',
      JSON.stringify(existingEvents)
    );

    alert('Event added successfully!');

    navigate('/admin');
  };

  return (
    <div className="add-event-page">
      <div className="add-event-card">
        <h1>Add New Event</h1>
        <p>Enter the details of your event below.</p>

        <form onSubmit={handleSubmit}>
          <label>Event Title</label>
          <input
            type="text"
            placeholder="Enter event title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <label>Description</label>
          <textarea
            placeholder="Enter event description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <label>Event Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <label>Location</label>
          <input
            type="text"
            placeholder="Enter event location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          />

          <label>Ticket Price (₹)</label>
          <input
            type="number"
            min="0"
            placeholder="Enter ticket price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />

          <button type="submit">Add Event</button>
        </form>

        <button
          className="back-button"
          onClick={() => navigate('/admin')}
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}

export default AddEvent;