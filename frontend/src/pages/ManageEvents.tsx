import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import { INITIAL_EVENTS } from '../data/mockEvents';
import { EventItem } from '../types/event';
import '../styles/admin.css';
import { API_BASE_URL } from '../config/env';
import { getAuthToken } from '../utils/auth';


function ManageEvents() {
  const navigate = useNavigate();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);

  const fetchEvents = async () => {
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/events`);

      if (!response.ok) {
        throw new Error('Unable to fetch events');
      }

      const data = await response.json();
      setEvents(data.events || INITIAL_EVENTS);
    } catch (error) {
      console.error('Error fetching events:', error);
      setEvents(INITIAL_EVENTS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

const handleDelete = async (id: number, title: string) => {
  if (!window.confirm(`Are you sure you want to delete "${title}"?`)) {
    return;
  }

  try {
    const token = getAuthToken();

    if (!token) {
      alert('Please login again. Authentication token missing.');
      return;
    }

    const response = await fetch(
      `${API_BASE_URL}/api/events/${id}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Delete failed:', response.status, data);
      alert(data.error || 'Could not delete event.');
      return;
    }

    setEvents((previous) =>
      previous.filter((event) => event.id !== id)
    );

    alert('Event deleted successfully!');
  } catch (error) {
    console.error('Delete error:', error);
    alert('Server connection failed.');
  }
};

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!editingEvent) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/events/${editingEvent.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization:`Bearer ${getAuthToken()}`
          },
          body: JSON.stringify(editingEvent)
        }
      );

      if (!response.ok) {
        alert('Could not update event. Please check the backend API.');
        return;
      }

      setEvents((previous) =>
        previous.map((event) =>
          event.id === editingEvent.id ? editingEvent : event
        )
      );

      setEditingEvent(null);
      alert('Event updated successfully!');
    } catch (error) {
      console.error('Update error:', error);
      alert('Server connection failed. Event was not updated.');
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-dashboard manage-events-page">
        <div className="admin-header">
          <div>
            <h1>Manage Events</h1>
            <p>View, edit, and manage all platform events.</p>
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
                setEditingEvent({
                  ...editingEvent,
                  title: e.target.value
                })
              }
              required
            />

            <label>Description</label>
            <textarea
              value={editingEvent.description || ''}
              onChange={(e) =>
                setEditingEvent({
                  ...editingEvent,
                  description: e.target.value
                })
              }
            />

            <label>Category</label>
            <input
              value={editingEvent.category}
              onChange={(e) =>
                setEditingEvent({
                  ...editingEvent,
                  category: e.target.value
                })
              }
              required
            />

            <label>Date</label>
            <input
              type="date"
              value={String(editingEvent.event_date).slice(0, 10)}
              onChange={(e) =>
                setEditingEvent({
                  ...editingEvent,
                  event_date: e.target.value
                })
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

            <button
              type="button"
              onClick={() => setEditingEvent(null)}
            >
              Cancel
            </button>
          </form>
        )}

        <div className="admin-stat-card">
          <h3>Total Events: {events.length}</h3>
        </div>

        {loading ? (
          <p>Loading events...</p>
        ) : events.length === 0 ? (
          <p>No events available. Add your first event!</p>
        ) : (
          <div className="events-list">
            <table>
              <thead>
                <tr>
                  <th>Event Name</th>
                  <th>Category</th>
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
                    <td>{event.category}</td>
                    <td>{event.event_date}</td>
                    <td>{event.location}</td>
                    <td>
                      {Number(event.price) === 0
                        ? 'Free'
                        : `₹${event.price}`}
                    </td>
                    <td>
                      <button
                        onClick={() =>
                          setEditingEvent({ ...event })
                        }
                      >
                        Edit
                      </button>

                      <button
                        onClick={() =>
                          handleDelete(event.id, event.title)
                        }
                      >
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
}

export default ManageEvents;