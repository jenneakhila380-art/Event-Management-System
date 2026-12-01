import { useEffect, useState } from 'react';
import OrganizerSidebar from '../components/OrganizerSidebar';
import { getAuthToken } from '../utils/auth';
import '../styles/organizer-attendees.css';

interface Booking {
  bookingId?: string | number;
  id?: string | number;
  eventId?: number;
  eventTitle?: string;
  name?: string;
  userName?: string;
  attendeeName?: string;
  attendeeEmail?: string;
  email?: string;
  userEmail?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  paymentDate?: string;
  quantity?: number;
}

function OrganizerAttendees() {
  const [attendees, setAttendees] = useState<Booking[]>([]);

  useEffect(() => {
    const fetchAttendees = async () => {
      try {
        const token = getAuthToken();
        const response = await fetch('http://localhost:5001/api/organizers/bookings', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!response.ok) {
          throw new Error('Failed to load attendees');
        }
        const data = await response.json();
        setAttendees(Array.isArray(data.bookings) ? data.bookings : []);
      } catch (err) {
        console.error('Error loading organizer attendees:', err);
        setAttendees([]);
      }
    };

    fetchAttendees();
  }, []);

  return (
    <div className="organizer-attendees-layout">
      <OrganizerSidebar />

      <main className="organizer-attendees-content">
        <h1>Manage Attendees</h1>
        <p>View registrations for your events.</p>

        <div className="attendee-summary">
          <div className="attendee-stat-card">
            <h3>Total Registrations</h3>
            <h2>{attendees.length}</h2>
          </div>
        </div>

        <div className="attendee-table-container">
          <h2>Registered Attendees</h2>

          {attendees.length === 0 ? (
            <p className="no-attendees">
              No attendees have registered for your events yet.
            </p>
          ) : (
            <div className="attendee-table-scroll">
              <table className="attendee-table">
                <thead>
                  <tr>
                    <th>Attendee</th>
                    <th>Email</th>
                    <th>Event</th>
                    <th>Tickets</th>
                    <th>Payment Status</th>
                    <th>Payment Method</th>
                  </tr>
                </thead>

                <tbody>
                  {attendees.map((attendee, index) => (
                    <tr key={attendee.bookingId || attendee.id || index}>
                      <td>
                        {attendee.attendeeName ||
                          attendee.userName ||
                          attendee.name ||
                          'Guest'}
                      </td>

                      <td>
                        {attendee.attendeeEmail ||
                          attendee.userEmail ||
                          attendee.email ||
                          'Not available'}
                      </td>

                      <td>{attendee.eventTitle || 'Event'}</td>

                      <td>{attendee.quantity || 1}</td>

                      <td>
                        <span className="attendee-status">
                          {attendee.paymentStatus || 'Pending'}
                        </span>
                      </td>

                      <td>{attendee.paymentMethod || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default OrganizerAttendees;