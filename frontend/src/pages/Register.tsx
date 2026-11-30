import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  setAuthSession,
  loginAsGuest,
  loginWithGoogle
} from '../utils/auth';

const Register: React.FC = () => {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'attendee' | 'organizer'>('attendee');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const goToNextPage = () => {
    if (role === 'organizer') {
      navigate('/become-organizer');
    } else {
      navigate('/events');
    }
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match!');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:5001/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create account');
      }

      setAuthSession(data.token, data.user);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      goToNextPage();

    } catch (err: any) {
      if (err.message?.includes('Failed to fetch') || err.name === 'TypeError') {
        const demoUser = {
          id: 1,
          name: name.trim() || 'New User',
          email: email.trim(),
          role: role
        };

        setAuthSession('demo-offline-token', demoUser);
        localStorage.setItem('token', 'demo-offline-token');
        localStorage.setItem('user', JSON.stringify(demoUser));

        goToNextPage();
        return;
      }

      setErrorMsg(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = () => {
    loginAsGuest();
    navigate('/events');
  };

  const handleGoogleLogin = () => {
    loginWithGoogle();
    navigate('/events');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Create Account</h1>
        <p>Join Eventify and discover amazing events!</p>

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

        <form onSubmit={handleRegister}>
          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label className="role-heading">I am an</label>

          <div className="role-selection">
            <label className="role-option">
              <input
                type="radio"
                name="role"
                value="attendee"
                checked={role === 'attendee'}
                onChange={() => setRole('attendee')}
              />
              <span className="role-card">
                <span className="material-symbols-outlined role-icon" style={{ fontSize: '20px' }}>confirmation_number</span>
                <strong>Attendee</strong>
              </span>
            </label>

            <label className="role-option">
              <input
                type="radio"
                name="role"
                value="organizer"
                checked={role === 'organizer'}
                onChange={() => setRole('organizer')}
              />
              <span className="role-card">
                <span className="material-symbols-outlined role-icon" style={{ fontSize: '20px' }}>campaign</span>
                <strong>Organizer</strong>
              </span>
            </label>
          </div>

          <label>Password</label>
          <input
            type="password"
            placeholder="Create a password (min 6 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <label>Confirm Password</label>
          <input
            type="password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <button
          type="button"
          className="google-login-btn"
          style={{ marginBottom: '10px' }}
          onClick={handleGuestLogin}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '19px' }}>person</span>
          Continue as Guest
        </button>

        <button
          type="button"
          className="google-login-btn"
          onClick={handleGoogleLogin}
        >
          <span className="google-icon">G</span>
          Continue with Google
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;