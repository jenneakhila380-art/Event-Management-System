import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import OrganizerSidebar from '../components/OrganizerSidebar';
import { getAuthToken } from '../utils/auth';
import '../styles/manage-my-events.css';
import { API_BASE_URL } from '../config/env';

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
}

function ManageMyEvents() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyEvents = async () => {
      setLoading(true);
      try {
        const token = getAuthToken();
        const response = await fetch(`${API_BASE_URL}/api/organizers/events`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Failed to load events');
        }
        setEvents(Array.isArray(data.events) ? data.events : []);
      } catch (error) {
        console.error('Error loading organizer events:', error);
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMyEvents();
  }, []);

  const handleDelete = async (id: number) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this event?'
    );

    if (!confirmDelete) return;

    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/api/events/${id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) {
        alert('Could not delete event from server.');
        return;
      }

      setEvents((prev) => prev.filter((event) => event.id !== id));
      alert('Event deleted successfully!');
    } catch {
      alert('Unable to reach server to delete event.');
    }
  };

  const handleEdit = (event: EventItem) => {
    navigate(`/organizer/edit-event/${event.id}`);
  };

  return (
    <div className="manage-my-events-layout">

      <OrganizerSidebar />

      <main className="manage-my-events-content">

        <div className="manage-my-events-header">
          <div>
            <h1>Manage My Events</h1>
            <p>View and manage all your created events.</p>
          </div>

          <button onClick={() => navigate('/organizer/add-event')}>
            + Create New Event
          </button>
        </div>

        <div className="my-events-count">
          <h3>Total Events: {events.length}</h3>
        </div>

        {loading ? (
          <div className="no-my-events">
            <p>Loading your events...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="no-my-events">
            <h2>No Events Found</h2>
            <p>You haven't created any events yet.</p>
          </div>
        ) : (
          <div className="my-events-grid">

            {events.map((event) => (
              <div className="my-event-card" key={event.id}>

                <div className="my-event-card-header">
                  <span>{event.category}</span>
                  <span className="my-event-status">
                    {event.status}
                  </span>
                </div>

                <h2>{event.title}</h2>

                <p className="flex items-center gap-2"><span className="material-symbols-outlined text-sm text-primary">calendar_today</span> <span>{event.eventDate}</span></p>
                <p className="flex items-center gap-2"><span className="material-symbols-outlined text-sm text-secondary">schedule</span> <span>{event.startTime} - {event.endTime}</span></p>
                <p className="flex items-center gap-2"><span className="material-symbols-outlined text-sm text-secondary">location_on</span> <span>{event.location}</span></p>
                <p className="flex items-center gap-2"><span className="material-symbols-outlined text-sm text-tertiary">payments</span> <span>₹{event.price}</span></p>
                <p>Total Tickets: {event.totalTickets}</p>

                <p className="my-event-description">
                  {event.description}
                </p>

                <div className="my-event-actions">
                  <button
                    className="my-event-edit-btn"
                    onClick={() => handleEdit(event)}
                  >
                    Edit
                  </button>

                  <button
                    className="my-event-delete-btn"
                    onClick={() => handleDelete(event.id)}
                  >
                    Delete
                  </button>
                </div>

              </div>
            ))}

          </div>
        )}

      </main>
    </div>
  );
}

export default ManageMyEvents;