import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuthToken } from '../utils/auth';
import '../styles/admin.css';
import { API_BASE_URL } from '../config/env';

interface Category {
  id: number;
  name: string;
  icon?: string;
}

function AddEvent() {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/categories`);

        if (!response.ok) {
          throw new Error('Unable to load categories.');
        }

        const data = await response.json();
        const loadedCategories: Category[] = data.categories || [];

        setCategories(loadedCategories);

        if (loadedCategories.length > 0) {
          setCategory(loadedCategories[0].name.toLowerCase());
        }
      } catch (error) {
        console.error('Category loading error:', error);
        setErrorMsg('Unable to load categories. Please refresh the page.');
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      setErrorMsg('Please select a JPG, PNG or WEBP image.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Image size must be less than 5 MB.');
      e.target.value = '';
      return;
    }

    setErrorMsg('');
    setSelectedImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const token = getAuthToken();

      if (!token) {
        throw new Error('Please log in as an admin before creating an event.');
      }

      const newEvent = {
        title: title.trim(),
        description: description.trim(),
        event_date: date,
        location: location.trim(),
        price: Number(price),
        category: category.toLowerCase(),
        is_featured: false,
        status: 'Published'
      };

      const response = await fetch(`${API_BASE_URL}/api/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newEvent)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create event.');
      }

      const eventId = data.event?.id;

      if (!eventId) {
        throw new Error('Event was created, but its ID was not returned.');
      }

      if (selectedImage) {
        const formData = new FormData();
        formData.append('image', selectedImage);

        const imageResponse = await fetch(
          `${API_BASE_URL}/api/events/${eventId}/image`,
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
            `Event created, but image upload failed: ${imageData.error || 'Please try again.'}`
          );
        }
      }

      alert('Event created successfully!');
      navigate('/admin/manage-events');

    } catch (error) {
      console.error('Create event error:', error);
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Unable to create event.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-event-container">
      <div className="add-event-card">
        <h2>Add New Event</h2>
        <p>Create and publish a new event for Eventify users.</p>

        {errorMsg && (
          <div
            style={{
              color: '#f87171',
              background: 'rgba(239, 68, 68, 0.1)',
              padding: '10px',
              borderRadius: '8px',
              marginBottom: '16px'
            }}
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label>Event Title</label>
          <input
            type="text"
            placeholder="e.g. AI & Cloud Summit"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <label>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            disabled={categoriesLoading || categories.length === 0}
            style={{
              width: '100%',
              padding: '12px',
              background: '#080b18',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              marginBottom: '14px'
            }}
          >
            {categories.length === 0 && (
              <option value="">No categories available</option>
            )}

            {categories.map((item) => (
              <option key={item.id} value={item.name.toLowerCase()}>
                {item.name}
              </option>
            ))}
          </select>

          <label>Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <label>Location / City</label>
          <input
            type="text"
            placeholder="e.g. Hyderabad, India"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          />

          <label>Ticket Price (₹)</label>
          <input
            type="number"
            min="0"
            placeholder="0 for Free"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />

          <label>Description</label>
          <textarea
            placeholder="Event details and agenda..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            required
            style={{
              width: '100%',
              padding: '12px',
              background: '#080b18',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              marginBottom: '18px'
            }}
          />

          <label>Event Image</label>

          <div
            style={{
              border: '1px dashed rgba(255,255,255,0.3)',
              borderRadius: '10px',
              padding: '16px',
              marginBottom: '18px'
            }}
          >
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              style={{ width: '100%', color: '#fff' }}
            />

            <p style={{ color: '#aaa', fontSize: '13px' }}>
              Select an image from your gallery or computer. JPG, PNG or WEBP,
              maximum 5 MB.
            </p>

            {preview && (
              <div style={{ marginTop: '12px' }}>
                <img
                  src={preview}
                  alt="Event preview"
                  style={{
                    width: '100%',
                    maxHeight: '250px',
                    objectFit: 'cover',
                    borderRadius: '8px'
                  }}
                />

                <p style={{ color: '#c084fc', marginTop: '8px' }}>
                  {selectedImage?.name}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedImage(null);
                    setPreview('');
                  }}
                  style={{
                    padding: '8px 14px',
                    cursor: 'pointer',
                    marginTop: '5px'
                  }}
                >
                  Remove Image
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || categoriesLoading || categories.length === 0}
            className="primary-btn"
            style={{ width: '100%', cursor: 'pointer' }}
          >
            {loading ? 'Publishing Event...' : 'Publish Event'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddEvent;