import { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

interface Payment {
  paymentId: number;
  attendee_name: string;
  attendee_email: string;
  quantity: number;
  total_price: number;
  date: string;
  eventTitle: string;
  status: string;
  method: string;
}

function ManagePayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5001/api/admin/payments')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.payments) {
          setPayments(data.payments);
        }
        setLoading(false);
      })
      .catch(() => {
        const bookings = JSON.parse(localStorage.getItem('myBookings') || '[]');
        setPayments(
          bookings.map((b: any, idx: number) => ({
            paymentId: b.bookingId || idx + 1,
            attendee_name: b.attendeeName || 'Attendee',
            attendee_email: b.attendeeEmail || 'guest@eventify.com',
            quantity: b.quantity || 1,
            total_price: b.totalPrice || 0,
            date: b.bookingDate || new Date().toISOString(),
            eventTitle: b.eventTitle || 'Event',
            status: 'Completed',
            method: 'Credit Card / UPI'
          }))
        );
        setLoading(false);
      });
  }, []);

  return (
    <div className="admin-container">
      <AdminSidebar />

      <main className="admin-main">
        <div className="admin-header">
          <h1>Manage Payments</h1>
          <p>Transaction logs and revenue receipts from PostgreSQL bookings.</p>
        </div>

        {loading ? (
          <p style={{ color: '#9ca3af' }}>Loading payment records...</p>
        ) : payments.length === 0 ? (
          <p style={{ color: '#9ca3af' }}>No payment records found.</p>
        ) : (
          <div style={{ overflowX: 'auto', marginTop: '20px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: '#111629', borderRadius: '12px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#9ca3af' }}>
                  <th style={{ padding: '12px 16px' }}>Invoice ID</th>
                  <th style={{ padding: '12px 16px' }}>Event</th>
                  <th style={{ padding: '12px 16px' }}>Payer</th>
                  <th style={{ padding: '12px 16px' }}>Amount</th>
                  <th style={{ padding: '12px 16px' }}>Method</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 16px' }}>Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.paymentId} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '12px 16px', color: '#9ca3af' }}>#INV-{p.paymentId}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>{p.eventTitle}</td>
                    <td style={{ padding: '12px 16px' }}>{p.attendee_name}</td>
                    <td style={{ padding: '12px 16px', color: '#4ade80', fontWeight: 600 }}>
                      {Number(p.total_price) === 0 ? 'Free' : `₹${p.total_price}`}
                    </td>
                    <td style={{ padding: '12px 16px', color: '#cbd5e1' }}>{p.method}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#4ade80', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                        {p.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#9ca3af', fontSize: '13px' }}>
                      {new Date(p.date).toLocaleDateString()}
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

export default ManagePayments;
