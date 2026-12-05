import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { getAuthToken } from '../utils/auth';
import '../styles/admin.css';
import { API_BASE_URL } from '../config/env';

interface Report {
  reportId: string | number;
  contentTitle: string;
  contentType: string;
  reportedBy: string;
  reason: string;
  reportDate: string;
  status: 'Pending' | 'Reviewed' | 'Resolved';
}

const ReportedContent: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/api/reports`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error('Unable to load reports');
      const data = await response.json();
      setReports(Array.isArray(data.reports) ? data.reports : []);
    } catch (error) {
      console.error('Error loading reports:', error);
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const updateStatus = async (
    reportId: string | number,
    newStatus: Report['status']
  ) => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/api/reports/${reportId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const data = await response.json();
        alert(data.error || 'Could not update report status.');
        return;
      }

      setReports((prev) =>
        prev.map((report) =>
          report.reportId === reportId
            ? { ...report, status: newStatus }
            : report
        )
      );

      alert(`Report marked as ${newStatus}!`);
    } catch {
      alert('Unable to reach server.');
    }
  };

  const deleteReport = async (reportId: string | number) => {
    if (!window.confirm('Are you sure you want to delete this report?')) {
      return;
    }

    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/api/reports/${reportId}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) {
        alert('Could not delete report.');
        return;
      }

      setReports((prev) =>
        prev.filter((report) => report.reportId !== reportId)
      );

      alert('Report deleted successfully!');
    } catch {
      alert('Unable to reach server.');
    }
  };

  const pendingReports = reports.filter(
    (report) => report.status === 'Pending'
  );

  const reviewedReports = reports.filter(
    (report) => report.status === 'Reviewed'
  );

  const resolvedReports = reports.filter(
    (report) => report.status === 'Resolved'
  );

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-dashboard reported-content-page">
        <div className="admin-header">
          <div>
            <h1>Reported Content</h1>
            <p>Review and manage reported events and content.</p>
          </div>
        </div>

        <div className="report-stats">
          <div className="report-stat-card">
            <h3>Total Reports</h3>
            <p>{reports.length}</p>
          </div>

          <div className="report-stat-card">
            <h3>Pending</h3>
            <p>{pendingReports.length}</p>
          </div>

          <div className="report-stat-card">
            <h3>Reviewed</h3>
            <p>{reviewedReports.length}</p>
          </div>

          <div className="report-stat-card">
            <h3>Resolved</h3>
            <p>{resolvedReports.length}</p>
          </div>
        </div>

        <div className="report-list-card">
          <h2>All Reports</h2>

          {loading ? (
            <p className="no-reports">Loading reports...</p>
          ) : reports.length === 0 ? (
            <p className="no-reports">
              No reports available yet.
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Report ID</th>
                    <th>Content</th>
                    <th>Type</th>
                    <th>Reported By</th>
                    <th>Reason</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {reports.map((report) => (
                    <tr key={report.reportId}>
                      <td>{report.reportId}</td>
                      <td>{report.contentTitle}</td>
                      <td>{report.contentType}</td>
                      <td>{report.reportedBy}</td>
                      <td>{report.reason}</td>

                      <td>
                        {report.reportDate
                          ? new Date(
                              report.reportDate
                            ).toLocaleDateString('en-IN')
                          : 'N/A'}
                      </td>

                      <td>
                        <span
                          className={`report-status ${report.status.toLowerCase()}`}
                        >
                          {report.status}
                        </span>
                      </td>

                      <td>
                        <div className="report-actions">
                          {report.status === 'Pending' && (
                            <button
                              className="review-btn"
                              onClick={() =>
                                updateStatus(
                                  report.reportId,
                                  'Reviewed'
                                )
                              }
                            >
                              Review
                            </button>
                          )}

                          {report.status !== 'Resolved' && (
                            <button
                              className="resolve-btn"
                              onClick={() =>
                                updateStatus(
                                  report.reportId,
                                  'Resolved'
                                )
                              }
                            >
                              Resolve
                            </button>
                          )}

                          <button
                            className="delete-report-btn"
                            onClick={() =>
                              deleteReport(report.reportId)
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </td>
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
};

export default ReportedContent;
