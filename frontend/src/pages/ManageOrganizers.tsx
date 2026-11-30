import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

interface Organizer {
  id: number;
  name: string;
  email: string;
  phone: string;
  organization: string;
  status: string;
}

const ManageOrganizers: React.FC = () => {
  const [organizers, setOrganizers] = useState<Organizer[]>([]);

  useEffect(() => {
    try {
      const savedOrganizers = JSON.parse(
        localStorage.getItem('organizerApplications') || '[]'
      );

      setOrganizers(
        Array.isArray(savedOrganizers) ? savedOrganizers : []
      );
    } catch {
      setOrganizers([]);
    }
  }, []);

  const updateStatus = (id: number, status: string) => {
    const updatedOrganizers = organizers.map((organizer) =>
      organizer.id === id
        ? { ...organizer, status }
        : organizer
    );

    localStorage.setItem(
      'organizerApplications',
      JSON.stringify(updatedOrganizers)
    );

    setOrganizers(updatedOrganizers);
    alert(`Organizer ${status.toLowerCase()} successfully!`);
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
        </div>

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

          {organizers.length === 0 ? (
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