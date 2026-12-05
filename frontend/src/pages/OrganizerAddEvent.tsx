import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import OrganizerSidebar from '../components/OrganizerSidebar';
import { getAuthToken } from '../utils/auth';
import '../styles/organizer-add-event.css';
import { API_BASE_URL } from '../config/env';

interface Category {
  id: number;
  name: string;
  icon?: string;
}

interface SessionDraft {
  title: string;
  description: string;
  session_date: string;
  start_time: string;
  end_time: string;
  speaker_name: string;
  speaker_details: string;
  speaker_designation: string;
}

const API_URL = API_BASE_URL;

const emptySession: SessionDraft = {
  title: '',
  description: '',
  session_date: '',
  start_time: '',
  end_time: '',
  speaker_name: '',
  speaker_details: '',
  speaker_designation: ''
};

function OrganizerAddEvent() {
  const navigate = useNavigate();

  const [event, setEvent] = useState({
    title: '',
    category: '',
    eventDate: '',
    startTime: '',
    endTime: '',
    location: '',
    price: '',
    totalTickets: '',
    description: ''
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');

  // Event schedule
  const [sessions, setSessions] = useState<SessionDraft[]>([]);
  const [newSession, setNewSession] = useState<SessionDraft>({
    ...emptySession
  });

  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/api/categories`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to load categories.');
        }

        const categoryList: Category[] = data.categories || [];
        setCategories(categoryList);

        if (categoryList.length > 0) {
          setEvent(prev => ({
            ...prev,
            category: categoryList[0].name.toLowerCase()
          }));
        }
      } catch (error) {
        setCategoryError(
          error instanceof Error
            ? error.message
            : 'Unable to load categories.'
        );
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setEvent(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      alert('Please select a JPG, PNG or WEBP image.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must not exceed 5 MB.');
      e.target.value = '';
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview('');

    const imageInput = document.getElementById(
      'organizer-event-image'
    ) as HTMLInputElement | null;

    if (imageInput) {
      imageInput.value = '';
    }
  };

  // Update the session form
  const handleSessionChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setNewSession(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Add or update a session in the local schedule
  const handleAddSession = () => {
    if (
      !newSession.title.trim() ||
      !newSession.session_date ||
      !newSession.start_time ||
      !newSession.end_time
    ) {
      alert('Please enter the session title, date and timings.');
      return;
    }

    if (newSession.end_time <= newSession.start_time) {
      alert('Session end time must be later than start time.');
      return;
    }

    if (
      event.eventDate &&
      newSession.session_date < event.eventDate
    ) {
      alert('Session date cannot be before the main event date.');
      return;
    }

    if (
      event.eventDate &&
      newSession.session_date > event.eventDate
    ) {
      alert('Session date cannot be after the main event date.');
      return;
    }

    if (editingIndex !== null) {
      setSessions(prev =>
        prev.map((session, index) =>
          index === editingIndex ? { ...newSession } : session
        )
      );

      setEditingIndex(null);
    } else {
      setSessions(prev => [...prev, { ...newSession }]);
    }

    setNewSession({
      ...emptySession,
      session_date: event.eventDate
    });
  };

  const handleEditSession = (index: number) => {
    setNewSession({ ...sessions[index] });
    setEditingIndex(index);
  };

  const handleRemoveSession = (index: number) => {
    setSessions(prev => prev.filter((_, i) => i !== index));

    if (editingIndex === index) {
      setNewSession({
        ...emptySession,
        session_date: event.eventDate
      });
      setEditingIndex(null);
    } else if (editingIndex !== null && editingIndex > index) {
      setEditingIndex(editingIndex - 1);
    }
  };

  const cancelSessionEdit = () => {
    setNewSession({
      ...emptySession,
      session_date: event.eventDate
    });
    setEditingIndex(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (editingIndex !== null) {
      alert('Please save or cancel your session edit before creating the event.');
      return;
    }

    setSubmitting(true);

    try {
      const token = getAuthToken();

      if (!token) {
        throw new Error('Please login before creating an event.');
      }

      if (!event.category) {
        throw new Error('Please select an event category.');
      }

      if (
        event.price.trim() === '' ||
        Number(event.price) < 0 ||
        !Number.isFinite(Number(event.price))
      ) {
        throw new Error('Please enter a valid ticket price.');
      }

      if (
        !Number.isInteger(Number(event.totalTickets)) ||
        Number(event.totalTickets) < 1
      ) {
        throw new Error('Total tickets must be at least 1.');
      }

      if (event.endTime <= event.startTime) {
        throw new Error('End time must be later than start time.');
      }

      // Step 1: Create the main event
      const response = await fetch(`${API_URL}/api/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: event.title.trim(),
          category: event.category.toLowerCase(),
          event_date: event.eventDate,
          start_time: event.startTime,
          end_time: event.endTime,
          location: event.location.trim(),
          price: Number(event.price),
          total_tickets: Number(event.totalTickets),
          status: 'Published',
          description: event.description.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to create event.');
      }

      const eventId = data.event?.id;

      if (!eventId) {
        throw new Error('Event was created, but its ID was not returned.');
      }

      // Step 2: Upload event poster
      if (selectedImage) {
        const formData = new FormData();
        formData.append('image', selectedImage);

        const imageResponse = await fetch(
          `${API_URL}/api/events/${eventId}/image`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`
            },
            body: formData
          }
        );

        const imageData = await imageResponse.json();

        if (!imageResponse.ok) {
          throw new Error(
            `Event created, but image upload failed: ${
              imageData.error || 'Please try again.'
            }`
          );
        }
      }

      // Step 3: Save all event sessions
      for (const session of sessions) {
        const sessionResponse = await fetch(
          `${API_URL}/api/events/${eventId}/sessions`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(session)
          }
        );

        const sessionData = await sessionResponse.json();

        if (!sessionResponse.ok) {
          throw new Error(
            `Event created, but a session could not be saved: ${
              sessionData.error || 'Please try again.'
            }`
          );
        }
      }

      alert(
        `Event created successfully with ${sessions.length} session(s)!`
      );

      navigate('/organizer/events');

    } catch (error) {
      console.error('Error creating event:', error);

      alert(
        error instanceof Error
          ? error.message
          : 'Unable to create event. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="organizer-add-event-layout">
      <OrganizerSidebar />

      <main className="organizer-add-event-content">
        <h1>Create New Event</h1>

        <p>
          Add your event details, upload an attractive poster
          and plan your event sessions.
        </p>

        <form
          className="organizer-add-event-form"
          onSubmit={handleSubmit}
        >
          <label>Event Title</label>

          <input
            name="title"
            value={event.title}
            onChange={handleChange}
            placeholder="Enter event title"
            required
          />

          <label>Event Category</label>

          <select
            name="category"
            value={event.category}
            onChange={handleChange}
            required
            disabled={categoriesLoading || categories.length === 0}
          >
            {categoriesLoading ? (
              <option value="">Loading categories...</option>
            ) : categories.length === 0 ? (
              <option value="">No categories available</option>
            ) : (
              <>
                <option value="">Select Category</option>

                {categories.map(category => (
                  <option
                    key={category.id}
                    value={category.name.toLowerCase()}
                  >
                    {category.name}
                  </option>
                ))}
              </>
            )}
          </select>

          {categoryError && (
            <p style={{ color: '#f87171' }}>{categoryError}</p>
          )}

          <label>Event Poster / Image</label>

          <div className="organizer-image-upload">
            <input
              id="organizer-event-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
            />

            <p className="organizer-image-help">
              Upload JPG, PNG or WEBP. Maximum size: 5 MB.
            </p>

            {imagePreview && (
              <div className="organizer-image-preview">
                <img
                  src={imagePreview}
                  alt="Event poster preview"
                />

                <button
                  type="button"
                  className="organizer-remove-image-btn"
                  onClick={removeImage}
                  disabled={submitting}
                >
                  Remove Image
                </button>
              </div>
            )}
          </div>

          <label>Event Date</label>

          <input
            type="date"
            name="eventDate"
            value={event.eventDate}
            onChange={handleChange}
            min={new Date().toISOString().split('T')[0]}
            required
          />

          <div className="organizer-time-row">
            <div>
              <label>Start Time</label>

              <input
                type="time"
                name="startTime"
                value={event.startTime}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>End Time</label>

              <input
                type="time"
                name="endTime"
                value={event.endTime}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <label>Event Location</label>

          <input
            name="location"
            value={event.location}
            onChange={handleChange}
            placeholder="Enter venue or city"
            required
          />

          <label>Ticket Price (₹)</label>

          <input
            type="number"
            name="price"
            value={event.price}
            onChange={handleChange}
            min="0"
            placeholder="Enter ticket price"
            required
          />

          <label>Total Tickets</label>

          <input
            type="number"
            name="totalTickets"
            value={event.totalTickets}
            onChange={handleChange}
            min="1"
            placeholder="Enter ticket quantity"
            required
          />

          <label>Event Description</label>

          <textarea
            name="description"
            value={event.description}
            onChange={handleChange}
            rows={5}
            placeholder="Describe your event..."
            required
          />

          {/* EVENT SCHEDULE SECTION */}
          <div className="event-schedule-section">
            <h2>Event Schedule</h2>

            <p>
              Add individual sessions, their timings and speaker details.
            </p>

            <div className="event-session-form">
              <h3>
                {editingIndex !== null ? 'Edit Session' : 'Add New Session'}
              </h3>

              <label>Session Title</label>

              <input
                name="title"
                value={newSession.title}
                onChange={handleSessionChange}
                placeholder="Example: Introduction to Artificial Intelligence"
              />

              <label>Session Date</label>

              <input
                type="date"
                name="session_date"
                value={newSession.session_date}
                onChange={handleSessionChange}
                min={event.eventDate || undefined}
                max={event.eventDate || undefined}
              />

              <div className="organizer-time-row">
                <div>
                  <label>Session Start Time</label>

                  <input
                    type="time"
                    name="start_time"
                    value={newSession.start_time}
                    onChange={handleSessionChange}
                  />
                </div>

                <div>
                  <label>Session End Time</label>

                  <input
                    type="time"
                    name="end_time"
                    value={newSession.end_time}
                    onChange={handleSessionChange}
                  />
                </div>
              </div>

              <label>Session Description</label>

              <textarea
                name="description"
                value={newSession.description}
                onChange={handleSessionChange}
                rows={3}
                placeholder="What will this session cover?"
              />

              <label>Speaker Name</label>

              <input
                name="speaker_name"
                value={newSession.speaker_name}
                onChange={handleSessionChange}
                placeholder="Enter speaker name"
              />
              <label>Speaker Designation</label>
              <input
              type="text"
              name="speaker_designation"
              value={newSession.speaker_designation}
              onChange={handleSessionChange}
              placeholder="e.g. Senior Software Engineer"
              />
              <label>Speaker Details</label>

              <textarea
                name="speaker_details"
                value={newSession.speaker_details}
                onChange={handleSessionChange}
                rows={3}
                placeholder="Enter speaker designation or biography"
              />

              <button
                type="button"
                onClick={handleAddSession}
                disabled={submitting}
              >
                {editingIndex !== null ? 'Update Session' : 'Add Session'}
              </button>

              {editingIndex !== null && (
                <button
                  type="button"
                  className="organizer-cancel-btn"
                  onClick={cancelSessionEdit}
                  disabled={submitting}
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="event-session-list">
              <h3>Added Sessions ({sessions.length})</h3>

              {sessions.length === 0 ? (
                <p>No sessions added yet.</p>
              ) : (
                sessions.map((session, index) => (
                  <div
                    className="event-session-card"
                    key={index}
                  >
                    <h4>{session.title}</h4>

                    <p>
                      <strong>Date:</strong> {session.session_date}
                    </p>

                    <p>
                      <strong>Time:</strong> {session.start_time} - {session.end_time}
                    </p>

                    {session.speaker_name && (
                      <p>
                        <strong>Speaker:</strong> {session.speaker_name}
                      </p>
                    )}

                    {session.description && (
                      <p>{session.description}</p>
                    )}

                    <div className="event-session-actions">
                      <button
                        type="button"
                        onClick={() => handleEditSession(index)}
                        disabled={submitting}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="organizer-remove-image-btn"
                        onClick={() => handleRemoveSession(index)}
                        disabled={submitting}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={
              submitting ||
              categoriesLoading ||
              categories.length === 0
            }
          >
            {submitting ? 'Creating Event...' : 'Create Event'}
          </button>

          <button
            type="button"
            className="organizer-cancel-btn"
            onClick={() => navigate('/organizer/dashboard')}
            disabled={submitting}
          >
            Cancel
          </button>
        </form>
      </main>
    </div>
  );
}

export default OrganizerAddEvent;