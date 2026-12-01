import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

interface Booking {
  bookingId?: string | number;
  paymentId?: number;
  id?: number;
  transactionId?: string;
  attendeeName?: string;
  attendeeEmail?: string;
  attendee_name?: string;
  attendee_email?: string;
  eventTitle?: string;
  eventName?: string;
  quantity?: number;
  totalPrice?: number;
  total_price?: number;
  ticketPrice?: number;
  paymentStatus?: string;
  status?: string;
  paymentMethod?: string;
  method?: string;
  bookingDate?: string;
  paymentDate?: string;
  date?: string;
}

const ManagePayments: React.FC = () => {
  const [payments, setPayments] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPayments = async () => {
      try {
        const response = await fetch(
          'http://localhost:5001/api/admin/payments'
        );

        if (!response.ok) {
          throw new Error('Payment API unavailable');
        }

        const data = await response.json();

        if (Array.isArray(data.payments)) {
          setPayments(removeDuplicates(data.payments));
        } else {
          loadLocalPayments();
        }
      } catch (error) {
        console.error('Error loading payments:', error);
        loadLocalPayments();
      } finally {
        setLoading(false);
      }
    };

    const removeDuplicates = (records: Booking[]) => {
      return Array.from(
        new Map(
          records.map((payment, index) => [
            payment.bookingId ??
              payment.paymentId ??
              payment.id ??
              payment.transactionId ??
              `record-${index}`,
            payment
          ])
        ).values()
      ).reverse();
    };

    const loadLocalPayments = () => {
      try {
        const savedBookings = JSON.parse(
          localStorage.getItem('myBookings') || '[]'
        );

        setPayments(
          removeDuplicates(
            Array.isArray(savedBookings) ? savedBookings : []
          )
        );
      } catch (error) {
        console.error('Error reading local payments:', error);
        setPayments([]);
      }
    };

    loadPayments();
  }, []);

  const getAmount = (payment: Booking) => {
    if (payment.totalPrice !== undefined) {
      return Number(payment.totalPrice);
    }

    if (payment.total_price !== undefined) {
      return Number(payment.total_price);
    }

    return (
      Number(payment.ticketPrice ?? 0) *
      Number(payment.quantity ?? 1)
    );
  };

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

      <main className="admin-dashboard admin-dashboard manage-payments-page">
        <div className="admin-header">
          <div>
            <h1>Manage Payments</h1>
            <p>View booking transactions and payment information.</p>
          </div>
        </div>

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

          {loading ? (
            <p className="no-payments">Loading payment records...</p>
          ) : payments.length === 0 ? (
            <p className="no-payments">
              No payment records available yet.
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>Attendee</th>
                    <th>Email</th>
                    <th>Event</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map((payment, index) => {
                    const status = getStatus(payment);

                    return (
                      <tr
                        key={
                          payment.bookingId ??
                          payment.paymentId ??
                          payment.id ??
                          index
                        }
                      >
                        <td>
                          {payment.transactionId ||
                            payment.paymentId ||
                            payment.bookingId ||
                            'N/A'}
                        </td>

                        <td>
                          {payment.attendeeName ||
                            payment.attendee_name ||
                            'N/A'}
                        </td>

                        <td>
                          {payment.attendeeEmail ||
                            payment.attendee_email ||
                            'N/A'}
                        </td>

                        <td>
                          {payment.eventTitle ||
                            payment.eventName ||
                            'N/A'}
                        </td>

                        <td>
                          {getAmount(payment) === 0
                            ? 'Free'
                            : `₹${getAmount(payment).toLocaleString('en-IN')}`}
                        </td>

                        <td>
                          {payment.paymentMethod ||
                            payment.method ||
                            'N/A'}
                        </td>

                        <td>
                          <span
                            className={`payment-status ${status.toLowerCase()}`}
                          >
                            {status}
                          </span>
                        </td>

                        <td>
                          {payment.paymentDate ||
                          payment.bookingDate ||
                          payment.date
                            ? new Date(
                                payment.paymentDate ||
                                  payment.bookingDate ||
                                  payment.date!
                              ).toLocaleDateString('en-IN')
                            : 'N/A'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ManagePayments;