import { useEffect, useState } from 'react';
import OrganizerSidebar from '../components/OrganizerSidebar';
import '../styles/organizer-reports.css';

interface OrganizerEvent {
  id: number;
  title: string;
  category: string;
  eventDate: string;
  location: string;
  price: number;
}

interface Booking {
  eventId?: number;
  eventTitle?: string;
  quantity?: number;
  totalAmount?: number;
  paymentStatus?: string;
}

function OrganizerReports() {
  const [events, setEvents] = useState<OrganizerEvent[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    const savedEvents = JSON.parse(
      localStorage.getItem('organizerEvents') || '[]'
    );

    const allBookings = JSON.parse(
      localStorage.getItem('myBookings') || '[]'
    );

    const eventIds = savedEvents.map(
      (event: OrganizerEvent) => event.id
    );

    const filteredBookings = allBookings.filter(
      (booking: Booking) =>
        eventIds.includes(Number(booking.eventId))
    );

    setEvents(savedEvents);
    setBookings(filteredBookings);
  }, []);

  const successfulBookings = bookings.filter(
    booking =>
      booking.paymentStatus?.toLowerCase() === 'successful'
  );

  const totalTicketsSold = bookings.reduce(
    (total, booking) => total + Number(booking.quantity || 1),
    0
  );

  const totalRevenue = successfulBookings.reduce(
    (total, booking) =>
      total + Number(booking.totalAmount || 0),
    0
  );

  return (
    <div className="organizer-reports-layout">
      <OrganizerSidebar />

      <main className="organizer-reports-content">
        <h1>Event Reports & Analytics</h1>
        <p>Track your event performance and business growth.</p>

        <div className="report-stats">
          <div className="report-stat-card">
            <h3>Total Events</h3>
            <h2>{events.length}</h2>
          </div>

          <div className="report-stat-card">
            <h3>Total Bookings</h3>
            <h2>{bookings.length}</h2>
          </div>

          <div className="report-stat-card">
            <h3>Tickets Sold</h3>
            <h2>{totalTicketsSold}</h2>
          </div>

          <div className="report-stat-card">
            <h3>Successful Payments</h3>
            <h2>{successfulBookings.length}</h2>
          </div>

          <div className="report-stat-card">
            <h3>Total Revenue</h3>
            <h2>₹{totalRevenue}</h2>
          </div>
        </div>

        <section className="report-events-section">
          <h2>Event Performance</h2>

          {events.length === 0 ? (
            <p>No events available for reporting.</p>
          ) : (
            <div className="report-table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Event Name</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Location</th>
                    <th>Tickets Sold</th>
                    <th>Revenue</th>
                  </tr>
                </thead>

                <tbody>
                  {events.map(event => {
                    const eventBookings = bookings.filter(
                      booking =>
                        Number(booking.eventId) === event.id
                    );

                    const eventSuccessfulBookings =
                      eventBookings.filter(
                        booking =>
                          booking.paymentStatus?.toLowerCase() ===
                          'successful'
                      );

                    const tickets = eventBookings.reduce(
                      (total, booking) =>
                        total + Number(booking.quantity || 1),
                      0
                    );

                    const revenue =
                      eventSuccessfulBookings.reduce(
                        (total, booking) =>
                          total + Number(booking.totalAmount || 0),
                        0
                      );

                    return (
                      <tr key={event.id}>
                        <td>{event.title}</td>
                        <td>{event.category}</td>
                        <td>{event.eventDate}</td>
                        <td>{event.location}</td>
                        <td>{tickets}</td>
                        <td>₹{revenue}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default OrganizerReports;