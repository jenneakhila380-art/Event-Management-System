import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { setAuthSession } from '../utils/auth';

const Register: React.FC = () => {
const navigate = useNavigate();

const [name, setName] = useState('');
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [confirmPassword, setConfirmPassword] = useState('');
const [role, setRole] = useState<'attendee' | 'organizer'>('attendee');
const [loading, setLoading] = useState(false);
const [errorMsg, setErrorMsg] = useState('');

const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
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
    throw new Error(data.error || 'Failed to create account.');
  }

  setAuthSession(data.token, data.user);

  if (role === 'organizer') {
    navigate('/become-organizer');
  } else {
    navigate('/events');
  }
} catch (err: any) {
  setErrorMsg(
    err.message || 'Unable to create your account. Please try again.'
  );
} finally {
  setLoading(false);
}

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
            <span className="role-icon">🎟️</span>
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
            <span className="role-icon">🎤</span>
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

    <p className="auth-switch">
      Already have an account? <Link to="/login">Login</Link>
    </p>
  </div>
</div>

);
};

export default Register;