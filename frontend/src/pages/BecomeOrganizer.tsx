import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuthUser } from '../utils/auth';
import '../styles/organizer.css';

const categories = [
  'Workshops',
  'Conferences',
  'Concerts',
  'Sports',
  'Cultural Events',
  'Seminars'
];

interface OrganizerApplication {
  id: number;
  name: string;
  email: string;
  phone: string;
  organization: string;
  organizationType: string;
  website: string;
  experience: string;
  description: string;
  eventCategories: string[];
  status: string;
  applicationDate: string;
}

const BecomeOrganizer: React.FC = () => {
  const navigate = useNavigate();
  const user = getAuthUser();

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    organization: '',
    organizationType: '',
    website: '',
    experience: '',
    description: ''
  });

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [applicationStatus, setApplicationStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user || user.email === 'guest@eventify.com') {
      alert('Please login with your account to apply as an organizer.');
      navigate('/login');
      return;
    }

    const loadStatus = async () => {
      try {
        const res = await fetch(
          `http://localhost:5001/api/organizers/status?email=${encodeURIComponent(user.email)}`
        );
        if (res.ok) {
          const data = await res.json();
          if (data.application && data.application.status !== 'Rejected') {
            setApplicationStatus(data.application.status);
            return;
          }
        }
      } catch {
        // Fallback to localStorage below
      }

      const applications: OrganizerApplication[] = JSON.parse(
        localStorage.getItem('organizerApplications') || '[]'
      );

      const existing = applications.find(
        app => app.email?.toLowerCase() === user.email.toLowerCase()
      );

      if (existing && existing.status !== 'Rejected') {
        setApplicationStatus(existing.status);
      }
    };

    loadStatus();
  }, [navigate, user?.email]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm(previous => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories(previous =>
      previous.includes(category)
        ? previous.filter(item => item !== category)
        : [...previous, category]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!user || user.email === 'guest@eventify.com') {
      navigate('/login');
      return;
    }

    if (selectedCategories.length === 0) {
      alert('Please select at least one event category.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        userId: user.id,
        name: user.name,
        email: user.email,
        phone: form.phone.trim(),
        organization: form.organization.trim(),
        organizationType: form.organizationType,
        website: form.website.trim(),
        experience: form.experience,
        description: form.description.trim(),
        eventCategories: selectedCategories,
      };

      const response = await fetch('http://localhost:5001/api/organizers/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409 && data.application?.status) {
          setApplicationStatus(data.application.status);
        }
        alert(data.error || 'Unable to submit your application.');
        return;
      }

      const savedApplication: OrganizerApplication = data.application || {
        id: Date.now(),
        ...payload,
        status: 'Pending',
        applicationDate: new Date().toISOString()
      };

      const applications: OrganizerApplication[] = JSON.parse(
        localStorage.getItem('organizerApplications') || '[]'
      );

      const updatedApplications = [
        ...applications.filter(
          app => app.email?.toLowerCase() !== user.email.toLowerCase()
        ),
        savedApplication
      ];

      localStorage.setItem(
        'organizerApplications',
        JSON.stringify(updatedApplications)
      );

      setApplicationStatus('Pending');

      alert('Your organizer application has been submitted successfully! Please wait for Admin approval.');

      navigate('/');
    } catch (error) {
      console.error('Application submission failed:', error);
      alert('Unable to reach the server. Please make sure the backend is running.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user || user.email === 'guest@eventify.com') {
    return null;
  }

  if (applicationStatus && applicationStatus !== 'Rejected') {
    return (
      <div className="organizer-register-page">
        <div className="organizer-register-card">
          <h1>Organizer Application</h1>
          <p>
            Hello {user.name}, your application has already been submitted.
          </p>
          <h2>Application Status: {applicationStatus}</h2>
          <p>
            {applicationStatus === 'Approved'
              ? 'Congratulations! Your organizer application has been approved.'
              : 'Your application is waiting for Admin approval.'}
          </p>
          <button onClick={() => navigate('/')}>Back to Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="organizer-register-page">
      <div className="organizer-register-card">
        <h1>Become an Organizer</h1>

        <p>
          Join Eventify and bring your events to life.
          Submit your organization details for Admin approval.
        </p>

        <form onSubmit={handleSubmit}>
          <h2>Personal Information</h2>

          <input
            name="name"
            placeholder="Full Name"
            value={form.name}
            readOnly
            required
          />

          <input
            name="email"
            type="email"
            placeholder="Email Address"
            value={form.email}
            readOnly
            required
          />

          <input
            name="phone"
            type="tel"
            placeholder="Phone Number"
            value={form.phone}
            onChange={handleChange}
            pattern="[0-9]{10}"
            title="Enter a 10-digit phone number"
            required
          />

          <h2>Organization Details</h2>

          <input
            name="organization"
            placeholder="Organization / College Name"
            value={form.organization}
            onChange={handleChange}
            required
          />

          <select
            name="organizationType"
            value={form.organizationType}
            onChange={handleChange}
            required
          >
            <option value="">Select Organization Type</option>
            <option value="College">College / University</option>
            <option value="Company">Company</option>
            <option value="Event Agency">Event Management Agency</option>
            <option value="Individual">Individual Organizer</option>
            <option value="Other">Other</option>
          </select>

          <input
            name="website"
            type="url"
            placeholder="Organization Website (Optional)"
            value={form.website}
            onChange={handleChange}
          />

          <h2>Event Information</h2>

          <label>Select Event Categories</label>

          <div className="organizer-category-options">
            {categories.map(category => (
              <label key={category}>
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category)}
                  onChange={() => toggleCategory(category)}
                />
                {category}
              </label>
            ))}
          </div>

          <select
            name="experience"
            value={form.experience}
            onChange={handleChange}
            required
          >
            <option value="">Previous Event Experience</option>
            <option value="No Experience">No Experience</option>
            <option value="1-2 Years">1–2 Years</option>
            <option value="3-5 Years">3–5 Years</option>
            <option value="5+ Years">More than 5 Years</option>
          </select>

          <textarea
            name="description"
            placeholder="Tell us about your organization and the events you plan to organize..."
            value={form.description}
            onChange={handleChange}
            rows={5}
            required
          />

          <button type="submit" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Organizer Application'}
          </button>

          <button
            type="button"
            className="organizer-back-btn"
            onClick={() => navigate('/')}
          >
            Back to Home
          </button>
        </form>
      </div>
    </div>
  );
};

export default BecomeOrganizer;