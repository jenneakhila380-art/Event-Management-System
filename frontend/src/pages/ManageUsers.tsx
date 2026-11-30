import { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

function ManageUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5001/api/admin/users')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.users) {
          setUsers(data.users);
        }
        setLoading(false);
      })
      .catch(() => {
        setUsers([
          { id: 1, name: 'Admin User', email: 'admin@eventify.com', role: 'organizer', created_at: new Date().toISOString() },
          { id: 2, name: 'Test Attendee', email: 'user@eventify.com', role: 'attendee', created_at: new Date().toISOString() }
        ]);
        setLoading(false);
      });
  }, []);

  return (
    <div className="admin-container">
      <AdminSidebar />

      <main className="admin-main">
        <div className="admin-header">
          <h1>Manage Users</h1>
          <p>Registered attendees and event organizers in PostgreSQL.</p>
        </div>

        {loading ? (
          <p style={{ color: '#9ca3af' }}>Loading users...</p>
        ) : (
          <div style={{ overflowX: 'auto', marginTop: '20px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: '#111629', borderRadius: '12px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#9ca3af' }}>
                  <th style={{ padding: '12px 16px' }}>User ID</th>
                  <th style={{ padding: '12px 16px' }}>Name</th>
                  <th style={{ padding: '12px 16px' }}>Email</th>
                  <th style={{ padding: '12px 16px' }}>Role</th>
                  <th style={{ padding: '12px 16px' }}>Joined Date</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '12px 16px', color: '#9ca3af' }}>#{u.id}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>{u.name}</td>
                    <td style={{ padding: '12px 16px', color: '#cbd5e1' }}>{u.email}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        background: u.role === 'organizer' ? 'rgba(234, 179, 8, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                        color: u.role === 'organizer' ? '#facc15' : '#60a5fa',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        textTransform: 'capitalize'
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#9ca3af', fontSize: '13px' }}>
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

export default ManageUsers;
