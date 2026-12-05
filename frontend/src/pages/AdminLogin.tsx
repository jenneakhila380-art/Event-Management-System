import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { setAuthSession } from '../utils/auth';
import { TwoFactorStep } from '../components/TwoFactorStep';
import { API_BASE_URL } from '../config/env';

const AdminLogin: React.FC = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [challengeToken, setChallengeToken] = useState<string | null>(null);

  const completeAdminLogin = (token: string, user: any) => {
    if (user?.role !== 'admin') {
      setErrorMsg('Access denied. Only administrators can log in here.');
      return;
    }
    setAuthSession(token, user);
    navigate('/admin');
  };

  const handleAdminLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Please enter your email and password.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Invalid email or password.');
      }

      if (data.requires2fa) {
        setChallengeToken(data.challengeToken);
        return;
      }

      completeAdminLogin(data.token, data.user);
    } catch (err: any) {
      if (err.name === 'TypeError') {
        setErrorMsg('Cannot connect to the server. Please start your backend.');
      } else {
        setErrorMsg(err.message || 'Admin login failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Admin Login</h1>
        <p>Sign in to access the Eventify administration dashboard.</p>

        {errorMsg && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            color: '#f87171',
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '14px',
            marginBottom: '16px'
          }}>
            {errorMsg}
          </div>
        )}

        {challengeToken ? (
          <TwoFactorStep
            challengeToken={challengeToken}
            onVerified={(data) => completeAdminLogin(data.token, data.user)}
            onCancel={() => setChallengeToken(null)}
          />
        ) : (
        <form onSubmit={handleAdminLogin}>
          <label>Admin Email</label>
          <input
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Verifying...' : 'Login as Admin'}
          </button>
        </form>
        )}

        <p className="auth-switch">
          <Link to="/">Back to Home</Link>
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;