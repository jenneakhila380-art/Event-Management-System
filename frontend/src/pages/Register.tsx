import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  setAuthSession,
  loginAsGuest
} from '../utils/auth';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { API_BASE_URL } from '../config/env';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectState = location.state as { from?: string; message?: string } | null;
  const redirectTo = redirectState?.from || '/events';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'attendee' | 'organizer'>('attendee');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const handleRegister = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setErrorMsg('');

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match!');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/signup`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
            role: 'attendee',
            acceptedTerms
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Failed to create account.'
        );
      }

      setAuthSession(data.token, data.user);

      if (role === 'organizer') {
        navigate('/become-organizer');
      } else {
        navigate(redirectTo, { replace: true });
      }

    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to create your account. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = () => {
    loginAsGuest();
    navigate('/events');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <h1>Create Account</h1>
        <p>Join Eventify and discover amazing events!</p>

        {errorMsg && (
          <div className="auth-error">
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
                <span className="material-symbols-outlined role-icon">
                  confirmation_number
                </span>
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
                <span className="material-symbols-outlined role-icon">
                  campaign
                </span>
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

          <label style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '13px', fontWeight: 400, margin: '4px 0 12px' }}>
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              style={{ width: 'auto', marginTop: '3px' }}
            />
            <span>
              I agree to the <Link to="/terms" target="_blank">Terms of Service</Link> and{' '}
              <Link to="/privacy" target="_blank">Privacy Policy</Link>.
            </span>
          </label>

          <button type="submit" disabled={loading || !acceptedTerms}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <GoogleSignInButton
          onSuccess={() => navigate(redirectTo, { replace: true })}
          onError={(msg) => setErrorMsg(msg)}
        />

        <button
          type="button"
          className="google-login-btn"
          onClick={handleGuestLogin}
        >
          <span className="material-symbols-outlined">
            person
          </span>
          Continue as Guest
        </button>

        <p className="auth-switch">
          Already have an account?{' '}
          <Link to="/login">Login</Link>
        </p>

      </div>
    </div>
  );
};

export default Register;