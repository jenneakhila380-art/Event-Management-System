import { useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

const DEFAULT_ORGANIZERS = [
  { id: 1, name: 'TechCon India', contact: 'admin@eventify.com', eventsCount: 3, status: 'Verified' },
  { id: 2, name: 'Hyderabad Live Arts', contact: 'arts@eventify.com', eventsCount: 2, status: 'Verified' },
  { id: 3, name: 'DesignWorks Studio', contact: 'design@eventify.com', eventsCount: 1, status: 'Pending' }
];

function ManageOrganizers() {
  const [organizers] = useState(DEFAULT_ORGANIZERS);

  return (
    <div className="admin-container">
      <AdminSidebar />

      <main className="admin-main">
        <div className="admin-header">
          <h1>Manage Organizers</h1>
          <p>Verified organizations and creators publishing events on Eventify.</p>
        </div>

        <div style={{ overflowX: 'auto', marginTop: '20px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: '#111629', borderRadius: '12px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#9ca3af' }}>
                <th style={{ padding: '12px 16px' }}>Organizer</th>
                <th style={{ padding: '12px 16px' }}>Contact Email</th>
                <th style={{ padding: '12px 16px' }}>Published Events</th>
                <th style={{ padding: '12px 16px' }}>Verification</th>
              </tr>
            </thead>
            <tbody>
              {organizers.map((org) => (
                <tr key={org.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>{org.name}</td>
                  <td style={{ padding: '12px 16px', color: '#cbd5e1' }}>{org.contact}</td>
                  <td style={{ padding: '12px 16px' }}>{org.eventsCount} events</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      background: org.status === 'Verified' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(234, 179, 8, 0.2)',
                      color: org.status === 'Verified' ? '#4ade80' : '#facc15',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}>
                      {org.status}
                    </span>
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

export default ManageOrganizers;
