import { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { getAuthToken } from '../utils/auth';
import '../styles/admin.css';
import { API_BASE_URL } from '../config/env';

interface ReportData {
  bookingId: number;
  eventTitle: string;
  attendeeName: string;
  attendeeEmail: string;
  quantity: number;
  totalPrice: number;
  paymentStatus: string;
  paymentDate: string;
}

function Reports() {
  const [reports, setReports] = useState<ReportData[]>([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const token = getAuthToken();

        const response = await fetch(
          `${API_BASE_URL}/api/admin/payments`,
          {
            headers: token
              ? { Authorization: `Bearer ${token}` }
              : {}
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch reports');
        }

        const data = await response.json();
        const payments = Array.isArray(data.payments)
          ? data.payments
          : [];

        setReports(payments.map((item: any) => ({
          bookingId: Number(item.bookingId),
          eventTitle: item.eventTitle || 'Unknown Event',
          attendeeName: item.attendee_name || 'Unknown',
          attendeeEmail: item.attendee_email || '',
          quantity: Number(item.quantity || 0),
          totalPrice: Number(item.total_price || 0),
          paymentStatus: item.status || 'Unknown',
          paymentDate: item.date
        })));
      } catch (error) {
        console.error('Reports error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const filteredReports = reports.filter(report => {
    if (!report.paymentDate) return false;

    const date = new Date(report.paymentDate);
    const start = startDate ? new Date(`${startDate}T00:00:00`) : null;
    const end = endDate ? new Date(`${endDate}T23:59:59`) : null;

    return (!start || date >= start) && (!end || date <= end);
  });

  const paidReports = filteredReports.filter(report =>
    ['completed', 'paid', 'successful', 'refunded'].includes(
      report.paymentStatus.toLowerCase()
    )
  );

  const totalRevenue = paidReports.reduce(
    (sum, report) => sum + (
      report.paymentStatus.toLowerCase() === 'refunded'
        ? 0
        : report.totalPrice
    ), 0
  );

  const refundedAmount = paidReports
    .filter(report => report.paymentStatus.toLowerCase() === 'refunded')
    .reduce((sum, report) => sum + report.totalPrice, 0);

  const downloadCSV = () => {
    const headers = [
      'Booking ID',
      'Event',
      'Attendee',
      'Email',
      'Tickets',
      'Amount',
      'Payment Status',
      'Payment Date'
    ];

    const rows = filteredReports.map(report => [
      report.bookingId,
      report.eventTitle,
      report.attendeeName,
      report.attendeeEmail,
      report.quantity,
      report.totalPrice,
      report.paymentStatus,
      report.paymentDate
    ]);

    const csv = [headers, ...rows]
      .map(row => row.map(value =>
        `"${String(value ?? '').replace(/"/g, '""')}"`
      ).join(','))
      .join('\n');

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'eventify-revenue-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main reports-page">
        <div className="admin-page-header">
          <h1>Reports & Analytics</h1>
          <p>Monitor revenue, refunds and booking performance.</p>
        </div>

        <div style={{
          display: 'flex',
          gap: '15px',
          flexWrap: 'wrap',
          marginBottom: '25px'
        }}>
          <label>
            Start Date
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
            />
          </label>

          <label>
            End Date
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              min={startDate || undefined}
            />
          </label>

          <button onClick={downloadCSV}>
            Download CSV
          </button>
        </div>

        {loading ? (
          <p>Loading reports...</p>
        ) : (
          <>
            <div className="dashboard-stats-grid">
              <div className="dashboard-stat-card green-stat">
                <p className="dashboard-stat-label">Net Revenue</p>
                <h3>₹{totalRevenue.toLocaleString('en-IN')}</h3>
              </div>

              <div className="dashboard-stat-card purple-stat">
                <p className="dashboard-stat-label">Total Bookings</p>
                <h3>{filteredReports.length}</h3>
              </div>

              <div className="dashboard-stat-card pink-stat">
                <p className="dashboard-stat-label">Refunded Amount</p>
                <h3>₹{refundedAmount.toLocaleString('en-IN')}</h3>
              </div>
            </div>

            <div className="recent-bookings-card" style={{
              marginTop: '25px',
              overflowX: 'auto'
            }}>
              <h2 style={{ padding: '20px' }}>Revenue Report</h2>

              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>BOOKING</th>
                    <th>EVENT</th>
                    <th>ATTENDEE</th>
                    <th>TICKETS</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                    <th>DATE</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredReports.map(report => (
                    <tr key={report.bookingId}>
                      <td>#{report.bookingId}</td>
                      <td>{report.eventTitle}</td>
                      <td>{report.attendeeName}</td>
                      <td>{report.quantity}</td>
                      <td>₹{report.totalPrice.toLocaleString('en-IN')}</td>
                      <td>{report.paymentStatus}</td>
                      <td>
                        {report.paymentDate
                          ? new Date(report.paymentDate).toLocaleDateString()
                          : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredReports.length === 0 && (
                <p style={{ padding: '20px' }}>
                  No report records found for this date range.
                </p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Reports;