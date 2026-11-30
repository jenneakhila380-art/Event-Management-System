import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

interface Booking {
  bookingId?: string | number;
  id?: number;
  transactionId?: string;
  attendeeName?: string;
  attendeeEmail?: string;
  eventTitle?: string;
  eventName?: string;
  totalPrice?: number;
  ticketPrice?: number;
  quantity?: number;
  paymentStatus?: string;
  status?: string;
  bookingDate?: string;
  paymentDate?: string;
}

const ManagePayments: React.FC = () => {
  const [payments, setPayments] = useState<Booking[]>([]);

  useEffect(() => {
    const savedBookings = localStorage.getItem('myBookings');

    if (savedBookings) {
      try {
        const parsed: Booking[] = JSON.parse(savedBookings);

        // Remove duplicate bookings without losing records
        const uniquePayments = Array.from(
          new Map(
            parsed.map((payment, index) => [
              payment.bookingId ??
                payment.id ??
                payment.transactionId ??
                `record-${index}`,
              payment
            ])
          ).values()
        );

        setPayments([...uniquePayments].reverse());
      } catch (error) {
        console.error('Error loading payments:', error);
        setPayments([]);
      }
    } else {
      setPayments([]);
    }
  }, []);

  const getAmount = (payment: Booking) =>
    Number(
      payment.totalPrice ??
      (
        Number(payment.ticketPrice ?? 0) *
        Number(payment.quantity ?? 1)
      )
    );

  const getStatus = (payment: Booking) => {
    const status = (
      payment.paymentStatus || payment.status || ''
    ).toLowerCase();

    if (
      status.includes('success') ||
      status.includes('paid') ||
      status.includes('complete')
    ) {
      return 'Successful';
    }

    if (status.includes('pending')) {
      return 'Pending';
    }

    if (status.includes('fail')) {
      return 'Failed';
    }

    return 'Unknown';
  };

  const successfulPayments = payments.filter(
    (payment) => getStatus(payment) === 'Successful'
  );

  const pendingPayments = payments.filter(
    (payment) => getStatus(payment) === 'Pending'
  );

  const totalRevenue = successfulPayments.reduce(
    (total, payment) => total + getAmount(payment),
    0
  );

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-dashboard">
        <h1>Manage Payments</h1>
        <p>View booking payment information.</p>

        <div className="payment-stats">
          <div className="payment-stat-card">
            <h3>Total Payments</h3>
            <p>{payments.length}</p>
          </div>

          <div className="payment-stat-card">
            <h3>Total Revenue</h3>
            <p>₹{totalRevenue.toLocaleString('en-IN')}</p>
          </div>

          <div className="payment-stat-card">
            <h3>Successful</h3>
            <p>{successfulPayments.length}</p>
          </div>

          <div className="payment-stat-card">
            <h3>Pending</h3>
            <p>{pendingPayments.length}</p>
          </div>
        </div>

        <div className="payment-list-card">
          <h2>Payment Transactions</h2>

          {payments.length === 0 ? (
            <p className="no-payments">
              No payment records available yet.
            </p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Attendee</th>
                  <th>Email</th>
                  <th>Event</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {payments.map((payment, index) => {
                  const status = getStatus(payment);

                  return (
                    <tr key={payment.bookingId ?? payment.id ?? index}>
                      <td>{payment.transactionId || 'N/A'}</td>

                      <td>{payment.attendeeName || 'N/A'}</td>

                      <td>{payment.attendeeEmail || 'N/A'}</td>

                      <td>
                        {payment.eventTitle || payment.eventName || 'N/A'}
                      </td>

                      <td>
                        ₹{getAmount(payment).toLocaleString('en-IN')}
                      </td>

                      <td>
                        <span className={`payment-status ${status.toLowerCase()}`}>
                          {status}
                        </span>
                      </td>

                      <td>
                        {payment.paymentDate || payment.bookingDate
                          ? new Date(
                              payment.paymentDate || payment.bookingDate!
                            ).toLocaleDateString('en-IN')
                          : 'N/A'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
};

export default ManagePayments;