import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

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

  useEffect(() => {
    try {
      const savedReports = localStorage.getItem('reportedContent');

      if (savedReports) {
        const parsed = JSON.parse(savedReports);
        setReports(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.error('Error loading reports:', error);
      setReports([]);
    }
  }, []);

  const updateStatus = (
    reportId: string | number,
    newStatus: Report['status']
  ) => {
    const updatedReports = reports.map((report) =>
      report.reportId === reportId
        ? { ...report, status: newStatus }
        : report
    );

    setReports(updatedReports);

    localStorage.setItem(
      'reportedContent',
      JSON.stringify(updatedReports)
    );

    alert(`Report marked as ${newStatus}!`);
  };

  const deleteReport = (reportId: string | number) => {
    if (!window.confirm('Are you sure you want to delete this report?')) {
      return;
    }

    const updatedReports = reports.filter(
      (report) => report.reportId !== reportId
    );

    setReports(updatedReports);

    localStorage.setItem(
      'reportedContent',
      JSON.stringify(updatedReports)
    );

    alert('Report deleted successfully!');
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

          {reports.length === 0 ? (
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