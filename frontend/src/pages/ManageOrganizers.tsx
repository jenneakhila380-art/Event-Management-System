import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { getAuthToken } from '../utils/auth';
import '../styles/admin.css';

interface Organizer {
  id: number;
  name: string;
  email: string;
  phone: string;
  organization: string;
  organizationType?: string;
  experience?: string;
  eventCategories?: string[];
  status: string;
  applicationDate?: string;
}

const ManageOrganizers: React.FC = () => {
  const [organizers, setOrganizers] = useState<Organizer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrganizers = async () => {
    setLoading(true);
    setError('');
    try {
      const token = getAuthToken();
      const response = await fetch('http://localhost:5001/api/admin/organizers', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Unable to load organizer applications');
      }

      const apiList: Organizer[] = Array.isArray(data.organizers) ? data.organizers : [];
      setOrganizers(apiList);
      localStorage.setItem('organizerApplications', JSON.stringify(apiList));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch organizer requests');
      try {
        const savedOrganizers = JSON.parse(
          localStorage.getItem('organizerApplications') || '[]'
        );
        setOrganizers(Array.isArray(savedOrganizers) ? savedOrganizers : []);
      } catch {
        setOrganizers([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizers();
  }, []);

  const updateStatus = async (id: number, status: 'Approved' | 'Rejected') => {
    try {
      const token = getAuthToken();
      const response = await fetch(`http://localhost:5001/api/admin/organizers/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update status');
      }

      const updatedOrganizers = organizers.map((organizer) =>
        organizer.id === id
          ? { ...organizer, status: data.organizer?.status || status }
          : organizer
      );

      localStorage.setItem(
        'organizerApplications',
        JSON.stringify(updatedOrganizers)
      );

      setOrganizers(updatedOrganizers);
      alert(`Organizer ${status.toLowerCase()} successfully!`);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to update organizer status.');
    }
  };

  const pending = organizers.filter(
    (organizer) => organizer.status === 'Pending'
  ).length;

  const approved = organizers.filter(
    (organizer) => organizer.status === 'Approved'
  ).length;

  const rejected = organizers.filter(
    (organizer) => organizer.status === 'Rejected'
  ).length;

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-dashboard">
        <div className="admin-header">
          <div>
            <h1>Manage Organizers</h1>
            <p>Review and manage organizer applications.</p>
          </div>
          <button
            type="button"
            onClick={fetchOrganizers}
            className="approve-btn"
            style={{ padding: '10px 16px' }}
          >
            Refresh
          </button>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            color: '#f87171',
            padding: '12px 16px',
            borderRadius: '10px',
            marginBottom: '20px',
            fontSize: '14px'
          }}>
            {error} — Make sure you are signed in via <strong>/admin-login</strong> as an administrator.
          </div>
        )}

        <div className="organizer-stats">
          <div className="organizer-stat-card">
            <h3>Total Applications</h3>
            <p>{organizers.length}</p>
          </div>

          <div className="organizer-stat-card pending-card">
            <h3>Pending</h3>
            <p>{pending}</p>
          </div>

          <div className="organizer-stat-card approved-card">
            <h3>Approved</h3>
            <p>{approved}</p>
          </div>

          <div className="organizer-stat-card rejected-card">
            <h3>Rejected</h3>
            <p>{rejected}</p>
          </div>
        </div>

        <div className="organizer-list-card">
          <h2>Organizer Applications</h2>

          {loading ? (
            <p className="no-organizers">Loading organizer applications...</p>
          ) : organizers.length === 0 ? (
            <p className="no-organizers">
              No organizer applications received yet.
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Organization</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {organizers.map((organizer) => (
                    <tr key={organizer.id}>
                      <td>{organizer.name}</td>
                      <td>{organizer.email}</td>
                      <td>{organizer.phone || 'Not provided'}</td>
                      <td>{organizer.organization}</td>
                      <td>{organizer.organizationType || '-'}</td>

                      <td>
                        <span
                          className={`organizer-status ${organizer.status.toLowerCase()}`}
                        >
                          {organizer.status}
                        </span>
                      </td>

                      <td>
                        {organizer.status === 'Pending' ? (
                          <div className="organizer-actions">
                            <button
                              className="approve-btn"
                              onClick={() =>
                                updateStatus(organizer.id, 'Approved')
                              }
                            >
                              Approve
                            </button>

                            <button
                              className="reject-btn"
                              onClick={() =>
                                updateStatus(organizer.id, 'Rejected')
                              }
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span>No actions</span>
                        )}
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

export default ManageOrganizers;
