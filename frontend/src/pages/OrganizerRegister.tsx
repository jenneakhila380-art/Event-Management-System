import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/auth.css';

const OrganizerRegister: React.FC = () => {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch('http://localhost:5001/api/organizers/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          organization: organization.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || 'Unable to submit organizer application.');
        return;
      }

      const newOrganizer = data.application || {
        id: Date.now(),
        name,
        email,
        phone,
        organization,
        status: 'Pending'
      };

      const existingOrganizers = JSON.parse(
        localStorage.getItem('organizerApplications') || '[]'
      );

      const updated = [
        ...existingOrganizers.filter(
          (app: any) => app.email?.toLowerCase() !== email.trim().toLowerCase()
        ),
        newOrganizer
      ];

      localStorage.setItem(
        'organizerApplications',
        JSON.stringify(updated)
      );

      alert('Organizer application submitted successfully!');
      navigate('/login');
    } catch (err) {
      console.error('Organizer register error:', err);
      alert('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Become an Organizer</h1>
        <p>Submit your details to organize events on Eventify.</p>

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your name"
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

          <label>Phone Number</label>
          <input
            type="tel"
            placeholder="Enter your phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />

          <label>Organization / College Name</label>
          <input
            type="text"
            placeholder="Enter organization name"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            required
          />

          <button type="submit" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>

        <p>
          Already registered?{' '}
          <span onClick={() => navigate('/login')}>
            Login
          </span>
        </p>
      </div>
    </div>
  );
};

export default OrganizerRegister;