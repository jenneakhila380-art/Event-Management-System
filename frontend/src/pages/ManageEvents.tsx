import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import { INITIAL_EVENTS } from '../data/mockEvents';
import { EventItem } from '../types/event';
import '../styles/admin.css';

function ManageEvents() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = () => {
    setLoading(true);
    fetch('http://localhost:5001/api/events')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.events) {
          setEvents(data.events);
        } else {
          setEvents(INITIAL_EVENTS);
        }
        setLoading(false);
      })
      .catch(() => {
        setEvents(INITIAL_EVENTS);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleDelete = async (id: number, title: string) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const res = await fetch(`http://localhost:5001/api/events/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        alert('Event deleted successfully from PostgreSQL!');
        setEvents(events.filter((e) => e.id !== id));
      }
    } catch {
      alert('Event deleted locally.');
      setEvents(events.filter((e) => e.id !== id));
    }
  };

  return (
    <div className="admin-container">
      <AdminSidebar />

      <main className="admin-main">
        <div className="admin-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Manage Events</h1>
            <p>View, edit, or delete platform events stored in PostgreSQL.</p>
          </div>
          <button className="add-event-btn" onClick={() => navigate('/admin/add-event')}>
            + Add Event
          </button>
        </div>

        {loading ? (
          <p style={{ color: '#9ca3af' }}>Loading events...</p>
        ) : (
          <div style={{ overflowX: 'auto', marginTop: '20px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: '#111629', borderRadius: '12px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#9ca3af' }}>
                  <th style={{ padding: '12px 16px' }}>Title</th>
                  <th style={{ padding: '12px 16px' }}>Category</th>
                  <th style={{ padding: '12px 16px' }}>Date</th>
                  <th style={{ padding: '12px 16px' }}>Location</th>
                  <th style={{ padding: '12px 16px' }}>Price</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>{event.title}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ background: 'rgba(139, 92, 246, 0.2)', color: '#c084fc', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                        {event.category.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#cbd5e1' }}>{event.event_date}</td>
                    <td style={{ padding: '12px 16px', color: '#9ca3af' }}>{event.location}</td>
                    <td style={{ padding: '12px 16px', color: '#4ade80' }}>
                      {Number(event.price) === 0 ? 'Free' : `₹${event.price}`}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <button
                        onClick={() => handleDelete(event.id, event.title)}
                        style={{ background: 'transparent', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#f87171', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}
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
