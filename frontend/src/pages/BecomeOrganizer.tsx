import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/organizer.css';

const categories = [
  'Workshops',
  'Conferences',
  'Concerts',
  'Sports',
  'Cultural Events',
  'Seminars'
];

const BecomeOrganizer: React.FC = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    organization: '',
    organizationType: '',
    website: '',
    experience: '',
    description: ''
  });

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories((previous) =>
      previous.includes(category)
        ? previous.filter((item) => item !== category)
        : [...previous, category]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedCategories.length === 0) {
      alert('Please select at least one event category.');
      return;
    }

    try {
      const existingApplications = JSON.parse(
        localStorage.getItem('organizerApplications') || '[]'
      );

      if (!Array.isArray(existingApplications)) {
        alert('Unable to load applications. Please try again.');
        return;
      }

      const alreadyApplied = existingApplications.some(
        (app: { email?: string }) =>
          app.email?.toLowerCase() === form.email.trim().toLowerCase()
      );

      if (alreadyApplied) {
        alert('You have already submitted an application.');
        return;
      }

      const newApplication = {
        id: Date.now(),
        ...form,
        email: form.email.trim(),
        name: form.name.trim(),
        phone: form.phone.trim(),
        organization: form.organization.trim(),
        eventCategories: selectedCategories,
        status: 'Pending',
        applicationDate: new Date().toISOString()
      };

      existingApplications.push(newApplication);

      localStorage.setItem(
        'organizerApplications',
        JSON.stringify(existingApplications)
      );

      alert('Your organizer application has been submitted successfully!');

      navigate('/');
    } catch (error) {
      console.error('Application submission failed:', error);
      alert('Unable to submit your application. Please try again.');
    }
  };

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
            onChange={handleChange}
            required
          />

          <input
            name="email"
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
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
            {categories.map((category) => (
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

          <button type="submit">
            Submit Organizer Application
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