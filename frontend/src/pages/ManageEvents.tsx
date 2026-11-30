import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  price: number;
}

const ManageEvents: React.FC = () => {
  const navigate = useNavigate();

  const [events, setEvents] = useState<Event[]>([]);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  useEffect(() => {
    const savedEvents = JSON.parse(
      localStorage.getItem('adminEvents') || '[]'
    );
    setEvents(savedEvents);
  }, []);

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      const updatedEvents = events.filter(
        (event) => event.id !== id
      );

      localStorage.setItem('adminEvents', JSON.stringify(updatedEvents));
      setEvents(updatedEvents);
      alert('Event deleted successfully!');
    }
  };

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!editingEvent) return;

    const updatedEvents = events.map((event) =>
      event.id === editingEvent.id ? editingEvent : event
    );

    localStorage.setItem('adminEvents', JSON.stringify(updatedEvents));
    setEvents(updatedEvents);
    setEditingEvent(null);

    alert('Event updated successfully!');
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-dashboard">
        <div className="admin-header">
          <div>
            <h1>Manage Events</h1>
            <p>View and manage all platform events.</p>
          </div>

          <button onClick={() => navigate('/admin/add-event')}>
            + Add New Event
          </button>
        </div>

        {editingEvent && (
          <form onSubmit={handleUpdate} className="admin-stat-card">
            <h2>Edit Event</h2>

            <label>Event Title</label>
            <input
              value={editingEvent.title}
              onChange={(e) =>
                setEditingEvent({ ...editingEvent, title: e.target.value })
              }
              required
            />

            <label>Description</label>
            <textarea
              value={editingEvent.description}
              onChange={(e) =>
                setEditingEvent({
                  ...editingEvent,
                  description: e.target.value
                })
              }
              required
            />

            <label>Date</label>
            <input
              type="date"
              value={editingEvent.date}
              onChange={(e) =>
                setEditingEvent({ ...editingEvent, date: e.target.value })
              }
              required
            />

            <label>Location</label>
            <input
              value={editingEvent.location}
              onChange={(e) =>
                setEditingEvent({
                  ...editingEvent,
                  location: e.target.value
                })
              }
              required
            />

            <label>Ticket Price (₹)</label>
            <input
              type="number"
              min="0"
              value={editingEvent.price}
              onChange={(e) =>
                setEditingEvent({
                  ...editingEvent,
                  price: Number(e.target.value)
                })
              }
              required
            />

            <button type="submit">Save Changes</button>
            <button type="button" onClick={() => setEditingEvent(null)}>
              Cancel
            </button>
          </form>
        )}

        <div className="admin-stat-card">
          <h3>Total Events: {events.length}</h3>
        </div>

        {events.length === 0 ? (
          <p>No events available. Add your first event!</p>
        ) : (
          <div className="events-list">
            <table>
              <thead>
                <tr>
                  <th>Event Name</th>
                  <th>Date</th>
                  <th>Location</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {events.map((event) => (
                  <tr key={event.id}>
                    <td>{event.title}</td>
                    <td>{event.date}</td>
                    <td>{event.location}</td>
                    <td>₹{event.price}</td>
                    <td>
                      <button
                        onClick={() => setEditingEvent({ ...event })}
                      >
                        Edit
                      </button>

                      <button onClick={() => handleDelete(event.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default ManageEvents;