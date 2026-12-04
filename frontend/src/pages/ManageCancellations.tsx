import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { getAuthToken } from '../utils/auth';
import '../styles/admin.css';
import { API_BASE_URL } from '../config/env';

interface CancellationRequest {
  bookingId: number;
  userId: number;
  eventId: number;
  attendeeName: string;
  attendeeEmail: string;
  quantity: number;
  totalPrice: number;
  paymentStatus: string;
  paymentMethod: string;
  transactionId: string | null;
  cancellationStatus: string;
  cancellationReason: string | null;
  requestedAt: string | null;
  cancelledAt: string | null;
  refundStatus: string;
  refundAmount: number;
  refundId: string | null;
  refundedAt: string | null;
  eventTitle: string;
  eventDate: string;
  eventLocation: string;
}

const ManageCancellations: React.FC = () => {
  const [requests, setRequests] = useState<CancellationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError('');

      const token = getAuthToken();

      const response = await fetch(
        `${API_BASE_URL}/api/admin/cancellation-requests`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch cancellation requests.');
      }

      setRequests(Array.isArray(data.requests) ? data.requests : []);
    } catch (err: any) {
      console.error('Error loading cancellation requests:', err);
      setError(err.message || 'Unable to load cancellation requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (
    bookingId: number,
    status: 'Approved' | 'Rejected'
  ) => {
    const action = status === 'Approved' ? 'approve' : 'reject';

    if (!window.confirm(`Are you sure you want to ${action} this cancellation request?`)) {
      return;
    }

    try {
      setProcessingId(bookingId);

      const token = getAuthToken();

      const response = await fetch(
        `${API_BASE_URL}/api/admin/cancellation-requests/${bookingId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to update cancellation request.');
      }

      alert(data.message || 'Cancellation request updated successfully.');
      await fetchRequests();
    } catch (err: any) {
      console.error('Cancellation action error:', err);
      alert(err.message || 'Something went wrong.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleRefund = async (request: CancellationRequest) => {
    const confirmed = window.confirm(
      `Process a Razorpay refund of ${formatAmount(request.refundAmount)} for booking #${request.bookingId}?\n\nThis will request a real refund through Razorpay.`
    );

    if (!confirmed) return;

    try {
      setProcessingId(request.bookingId);

      const token = getAuthToken();

      const response = await fetch(
        `${API_BASE_URL}/api/admin/cancellation-requests/${request.bookingId}/refund`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to process refund.');
      }

      alert(
        `${data.message}\nRefund ID: ${data.refundId || 'N/A'}\nStatus: ${data.refundStatus || 'N/A'}`
      );

      await fetchRequests();
    } catch (err: any) {
      console.error('Refund processing error:', err);
      alert(err.message || 'Something went wrong while processing the refund.');
      await fetchRequests();
    } finally {
      setProcessingId(null);
    }
  };

  const pendingRequests = requests.filter(
    request => request.cancellationStatus === 'Requested'
  );

  const approvedRequests = requests.filter(
    request => request.cancellationStatus === 'Cancelled'
  );

  const rejectedRequests = requests.filter(
    request => request.cancellationStatus === 'Rejected'
  );

  const filteredRequests =
    filter === 'All'
      ? requests
      : filter === 'Pending'
        ? pendingRequests
        : filter === 'Approved'
          ? approvedRequests
          : rejectedRequests;

  const formatAmount = (amount: number) => {
    const value = Number(amount || 0);

    return value === 0
      ? 'Free'
      : `₹${value.toLocaleString('en-IN')}`;
  };

  const formatDate = (date?: string | null) => {
    if (!date) return 'N/A';

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? 'N/A'
      : parsedDate.toLocaleDateString('en-IN');
  };

  const getStatusClass = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'requested':
      case 'pending':
      case 'processing':
        return 'pending';

      case 'cancelled':
      case 'processed':
        return 'successful';

      case 'rejected':
      case 'failed':
        return 'failed';

      default:
        return 'unknown';
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-dashboard manage-payments-page">
        <div className="admin-header">
          <div>
            <h1>Cancellation & Refund Management</h1>
            <p>
              Review attendee cancellation requests and manage refunds.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchRequests}
            disabled={loading || processingId !== null}
            className="refresh-cancellations-btn"
          >
            {loading ? 'Refreshing...' : '↻ Refresh'}
          </button>
        </div>

        <div className="payment-stats">
          <div className="payment-stat-card">
            <h3>Total Requests</h3>
            <p>{requests.length}</p>
          </div>

          <div className="payment-stat-card">
            <h3>Pending Requests</h3>
            <p>{pendingRequests.length}</p>
          </div>

          <div className="payment-stat-card">
            <h3>Approved</h3>
            <p>{approvedRequests.length}</p>
          </div>

          <div className="payment-stat-card">
            <h3>Rejected</h3>
            <p>{rejectedRequests.length}</p>
          </div>
        </div>

        <div className="payment-list-card">
          <div className="cancellation-list-header">
            <h2>Cancellation Requests</h2>

            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
              className="cancellation-filter"
            >
              <option value="All">All Requests</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {loading ? (
            <p className="no-payments">Loading cancellation requests...</p>
          ) : error ? (
            <div className="no-payments">
              <p>{error}</p>
              <button type="button" onClick={fetchRequests}>
                Try Again
              </button>
            </div>
          ) : filteredRequests.length === 0 ? (
            <p className="no-payments">No cancellation requests found.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Attendee</th>
                    <th>Email</th>
                    <th>Event</th>
                    <th>Tickets</th>
                    <th>Booking Amount</th>
                    <th>Refund Amount</th>
                    <th>Reason</th>
                    <th>Requested Date</th>
                    <th>Payment Status</th>
                    <th>Cancellation Status</th>
                    <th>Refund Status</th>
                    <th>Refund ID</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRequests.map(request => {
                    const isPending =
                      request.cancellationStatus === 'Requested';

                    const canProcessRefund =
                      request.cancellationStatus === 'Cancelled' &&
                      request.refundStatus === 'Pending' &&
                      !request.refundId &&
                      Number(request.refundAmount) > 0;

                    const isProcessing =
                      processingId === request.bookingId;

                    return (
                      <tr key={request.bookingId}>
                        <td>#{request.bookingId}</td>
                        <td>{request.attendeeName || 'N/A'}</td>
                        <td>{request.attendeeEmail || 'N/A'}</td>
                        <td>{request.eventTitle || 'N/A'}</td>
                        <td>{request.quantity}</td>
                        <td>{formatAmount(request.totalPrice)}</td>
                        <td>{formatAmount(request.refundAmount)}</td>
                        <td>{request.cancellationReason || 'Not provided'}</td>
                        <td>{formatDate(request.requestedAt)}</td>
                        <td>{request.paymentStatus || 'N/A'}</td>

                        <td>
                          <span
                            className={`payment-status ${getStatusClass(
                              request.cancellationStatus
                            )}`}
                          >
                            {request.cancellationStatus}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`payment-status ${getStatusClass(
                              request.refundStatus
                            )}`}
                          >
                            {request.refundStatus || 'N/A'}
                          </span>
                        </td>

                        <td>{request.refundId || 'N/A'}</td>

                        <td>
                          {isPending ? (
                            <div className="cancellation-actions">
                              <button
                                type="button"
                                className="approve-cancellation-btn"
                                disabled={processingId !== null}
                                onClick={() =>
                                  handleAction(request.bookingId, 'Approved')
                                }
                              >
                                {isProcessing ? 'Processing...' : 'Approve'}
                              </button>

                              <button
                                type="button"
                                className="reject-cancellation-btn"
                                disabled={processingId !== null}
                                onClick={() =>
                                  handleAction(request.bookingId, 'Rejected')
                                }
                              >
                                Reject
                              </button>
                            </div>
                          ) : canProcessRefund ? (
                            <button
                              type="button"
                              className="approve-cancellation-btn"
                              disabled={processingId !== null}
                              onClick={() => handleRefund(request)}
                            >
                              {isProcessing ? 'Processing...' : 'Process Refund'}
                            </button>
                          ) : request.refundStatus === 'Processing' ? (
                            <span>Refund processing</span>
                          ) : request.refundStatus === 'Processed' ? (
                            <span>Refund completed</span>
                          ) : request.cancellationStatus === 'Cancelled' ? (
                            <span>Approved</span>
                          ) : (
                            <span>Rejected</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="cancellation-refund-note">
          <strong>Refund information:</strong>
          <p>
            Process Refund sends a real refund request to Razorpay. A refund
            marked Processing is not necessarily completed yet. Check the
            Razorpay Dashboard for its final status.
          </p>
        </div>
      </main>
    </div>
  );
};

export default ManageCancellations;