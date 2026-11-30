import { useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

const DEFAULT_REPORTS = [
  { id: 1, eventTitle: 'Spam Crypto Meetup', reporter: 'alex@gmail.com', reason: 'Misleading event description and spam tickets', status: 'Pending Review', date: '2026-11-28' },
  { id: 2, eventTitle: 'Unauthorized Live Stream Party', reporter: 'priya@yahoo.com', reason: 'Copyrighted concert stream without permission', status: 'Resolved', date: '2026-11-25' }
];

function ReportedContent() {
  const [reports, setReports] = useState(DEFAULT_REPORTS);

  const handleResolve = (id: number) => {
    setReports(reports.map((r) => r.id === id ? { ...r, status: 'Resolved' } : r));
  };

  return (
    <div className="admin-container">
      <AdminSidebar />

      <main className="admin-main">
        <div className="admin-header">
          <h1>Reported Content</h1>
          <p>User-flagged events and content moderation queue.</p>
        </div>

        <div style={{ overflowX: 'auto', marginTop: '20px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: '#111629', borderRadius: '12px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#9ca3af' }}>
                <th style={{ padding: '12px 16px' }}>Reported Event</th>
                <th style={{ padding: '12px 16px' }}>Reporter</th>
                <th style={{ padding: '12px 16px' }}>Reason</th>
                <th style={{ padding: '12px 16px' }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>{r.eventTitle}</td>
                  <td style={{ padding: '12px 16px', color: '#cbd5e1' }}>{r.reporter}</td>
                  <td style={{ padding: '12px 16px', color: '#9ca3af', maxWidth: '300px' }}>{r.reason}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      background: r.status === 'Resolved' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                      color: r.status === 'Resolved' ? '#4ade80' : '#f87171',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}>
                      {r.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    {r.status === 'Pending Review' && (
                      <button
                        onClick={() => handleResolve(r.id)}
                        style={{ background: 'transparent', border: '1px solid #4ade80', color: '#4ade80', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}
                      >
                        Dismiss / Resolve
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

export default ReportedContent;
