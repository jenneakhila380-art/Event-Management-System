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
  const [category, setCategory] = useState('technology');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const newEvent = {
      title: title.trim(),
      description: description.trim(),
      event_date: date.trim(),
      location: location.trim(),
      price: Number(price) || 0,
      category: category.toLowerCase(),
      is_featured: false
    };

    try {
      const response = await fetch('http://localhost:5001/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEvent)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to add event');
      }

      alert('Event added successfully to PostgreSQL database!');
      navigate('/admin/manage-events');
    } catch (err: any) {
      // Fallback: save to localStorage if offline
      const existingEvents = JSON.parse(localStorage.getItem('adminEvents') || '[]');
      existingEvents.push({ id: Date.now(), ...newEvent });
      localStorage.setItem('adminEvents', JSON.stringify(existingEvents));

      alert('Event saved locally! (Backend offline fallback)');
      navigate('/admin/manage-events');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-event-container">
      <div className="add-event-card">
        <h2>Add New Event</h2>
        <p>Create and publish a new event for Eventify users.</p>

        {errorMsg && (
          <div style={{ color: '#f87171', background: 'rgba(239, 68, 68, 0.1)', padding: '10px', borderRadius: '8px', marginBottom: '16px' }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label>Event Title</label>
          <input
            type="text"
            placeholder="e.g. AI & Cloud Summit"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <label>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{ width: '100%', padding: '12px', background: '#080b18', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', marginBottom: '14px' }}
          >
            <option value="technology">Technology</option>
            <option value="music">Music</option>
            <option value="education">Education</option>
            <option value="arts">Arts</option>
            <option value="business">Business</option>
          </select>

          <label>Date & Time</label>
          <input
            type="text"
            placeholder="e.g. DEC 30, 2026"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <label>Location / City</label>
          <input
            type="text"
            placeholder="e.g. Hyderabad, India"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          />

          <label>Ticket Price (₹)</label>
          <input
            type="number"
            placeholder="0 for Free"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />

          <label>Description</label>
          <textarea
            placeholder="Event details and agenda..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            required
            style={{ width: '100%', padding: '12px', background: '#080b18', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', marginBottom: '18px' }}
          />

          <button type="submit" disabled={loading} className="primary-btn" style={{ width: '100%', cursor: 'pointer' }}>
            {loading ? 'Publishing Event...' : 'Publish Event'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddEvent;
