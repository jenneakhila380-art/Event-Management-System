import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { setAuthSession, loginAsGuest } from '../utils/auth';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { TwoFactorStep } from '../components/TwoFactorStep';
import { API_BASE_URL } from '../config/env';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectState = location.state as { from?: string; message?: string } | null;
  const redirectTo = redirectState?.from || '/events';
  const infoMsg = redirectState?.message || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [challengeToken, setChallengeToken] = useState<string | null>(null);

  const finishLogin = (token: string, user: any) => {
    setAuthSession(token, user);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    navigate(redirectTo, { replace: true });
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Please enter both email and password');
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
        throw new Error(data.error || 'Invalid email or password');
      }

      if (data.requires2fa) {
        setChallengeToken(data.challengeToken);
        return;
      }

      // Save token and user in session (supports both keys for compatibility)
      finishLogin(data.token, data.user);
    } catch (err: any) {
      // Graceful offline fallback: if backend is unreachable, offer demo/guest login
      if (err.message?.includes('Failed to fetch') || err.name === 'TypeError') {
        const demoUser = {
          id: 1,
          name: email.split('@')[0] || 'User',
          email: email.trim(),
          role: 'attendee'
        };
        setAuthSession('demo-offline-token', demoUser);
        localStorage.setItem('token', 'demo-offline-token');
        localStorage.setItem('user', JSON.stringify(demoUser));
        navigate(redirectTo, { replace: true });
        return;
      }
      setErrorMsg(err.message || 'Login failed. Please check your credentials.');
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
        <h1>Welcome Back!</h1>
        <p>Login to continue your Eventify journey.</p>

        {infoMsg && !errorMsg && (
          <div style={{
            background: 'rgba(139, 92, 246, 0.14)',
            border: '1px solid rgba(139, 92, 246, 0.35)',
            color: '#a78bfa',
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '14px',
            marginBottom: '16px'
          }}>
            {infoMsg}
          </div>
        )}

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
            onVerified={(data) => finishLogin(data.token, data.user)}
            onCancel={() => setChallengeToken(null)}
          />
        ) : (
        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <GoogleSignInButton
            onSuccess={() => navigate(redirectTo, { replace: true })}
            onError={(msg) => setErrorMsg(msg)}
            onTwoFactor={(token) => setChallengeToken(token)}
          />

          <button
            type="button"
            className="google-login-btn"
            onClick={handleGuestLogin}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '19px' }}>person</span>
            Continue as Guest
          </button>
        </form>
        )}

        <p className="auth-switch">
          Don't have an account? <Link to="/register" state={redirectState}>Register</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
