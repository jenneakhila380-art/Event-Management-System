import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import OrganizerSidebar from '../components/OrganizerSidebar';
import { getAuthToken } from '../utils/auth';
import '../styles/organizer-add-event.css';

interface Category {
  id: number;
  name: string;
  icon?: string;
}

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

  // Load categories created by Admin
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('http://localhost:5001/api/categories');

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

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setEvent({
      ...event,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setSubmitting(true);

    try {
      const token = getAuthToken();

      if (!token) {
        throw new Error('Please login before creating an event.');
      }

      if (!event.category) {
        throw new Error('Please select an event category.');
      }

      if (Number(event.price) < 0 || !Number.isFinite(Number(event.price))) {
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

      const response = await fetch('http://localhost:5001/api/events', {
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

      alert('Your event has been created successfully!');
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
        <p>Add the details of the event you want to organize.</p>

        <form className="organizer-add-event-form" onSubmit={handleSubmit}>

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
            <p style={{ color: '#f87171' }}>
              {categoryError}
            </p>
          )}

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

          <button
            type="submit"
            disabled={
              submitting ||
              categoriesLoading ||
              categories.length === 0
            }
          >
            {submitting ? 'Creating...' : 'Create Event'}
          </button>

          <button
            type="button"
            className="organizer-cancel-btn"
            onClick={() => navigate('/organizer/dashboard')}
          >
            Cancel
          </button>

        </form>

      </main>
    </div>
  );
}

export default OrganizerAddEvent;