import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  getAuthUser,
  getAuthToken,
  isAuthenticatedUser,
} from '../utils/auth';
import { API_BASE_URL } from '../config/env';

interface WishlistEvent {
  wishlist_id: number;
  id: number;
  title: string;
  category: string;
  event_date: string;
  location: string;
  price: number;
  description?: string;
  image_url?: string;
}

function MyWishlist() {
  const navigate = useNavigate();
  const currentUser = getAuthUser();
  const loggedIn = isAuthenticatedUser();

  const [events, setEvents] = useState<WishlistEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    try {
      const token = getAuthToken();

      const response = await fetch(
        `${API_BASE_URL}/api/wishlist`,
        {
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
        }
      );

      if (!response.ok) {
        setEvents([]);
        return;
      }

      const data = await response.json();

      setEvents(
        Array.isArray(data.wishlist) ? data.wishlist : []
      );
    } catch (error) {
      console.error('Wishlist fetch error:', error);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loggedIn) {
      navigate('/login', {
        replace: true,
        state: {
          from: '/my-wishlist',
          message: 'Please log in to view your wishlist.',
        },
      });
      return;
    }

    fetchWishlist();
  }, [loggedIn, currentUser?.email]);

  const handleRemove = async (eventId: number) => {
    try {
      const token = getAuthToken();

      const response = await fetch(
        `${API_BASE_URL}/api/wishlist/${eventId}`,
        {
          method: 'DELETE',
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
        }
      );

      if (!response.ok) {
        alert('Could not remove this event from your wishlist.');
        return;
      }

      setEvents((previous) =>
        previous.filter((event) => event.id !== eventId)
      );
    } catch {
      alert('Unable to connect to the server.');
    }
  };

  if (!loggedIn) return null;

  return (
    <div className="relative pt-28 pb-20 min-h-screen">
      <div className="max-w-5xl mx-auto px-6">

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 pb-6 border-b border-outline/15">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              Your Favorites
            </span>

            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-on-surface mt-1">
              My{' '}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Wishlist
              </span>
            </h1>

            <p className="text-xs text-on-surface-variant mt-1">
              Your saved events, all in one place.
            </p>
          </div>

          <Link
            to="/events"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline/15 text-xs font-semibold text-on-surface"
          >
            <span className="material-symbols-outlined text-sm">
              explore
            </span>
            Explore Events
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-20 text-on-surface-variant">
            <span className="material-symbols-outlined text-3xl text-primary animate-spin">
              progress_activity
            </span>
            <p className="text-xs mt-2">Loading your wishlist...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-24 rounded-3xl bg-surface-container/50 border border-outline/15">
            <span className="material-symbols-outlined text-5xl text-outline">
              favorite
            </span>

            <h2 className="font-display font-bold text-xl text-on-surface mt-3">
              Your Wishlist is Empty
            </h2>

            <p className="text-xs text-on-surface-variant max-w-sm mx-auto mt-2 mb-6">
              Save events you love and come back to them whenever you like.
            </p>

            <button
              onClick={() => navigate('/events')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-bold text-xs"
            >
              Discover Events
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((event) => (
              <div
                key={event.id}
                className="rounded-3xl bg-surface-container/80 border border-outline/15 p-6 shadow-xl hover:border-primary/40 transition-all"
              >
                {event.image_url && (
                  <img
                    src={event.image_url.startsWith('http')
                      ? event.image_url
                      : `${API_BASE_URL}${event.image_url}`}
                    alt={event.title}
                    className="w-full h-44 object-cover rounded-2xl mb-5"
                  />
                )}

                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
                    {event.category}
                  </span>

                  <button
                    onClick={() => handleRemove(event.id)}
                    title="Remove from wishlist"
                    className="text-red-400 hover:text-red-300 transition-colors"
                  >
                    <span className="material-symbols-outlined">
                      favorite
                    </span>
                  </button>
                </div>

                <h3 className="font-display font-bold text-xl text-on-surface">
                  {event.title}
                </h3>

                <div className="mt-4 space-y-2 text-xs text-on-surface-variant">
                  <p className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-primary">
                      calendar_today
                    </span>
                    {event.event_date
                      ? new Date(event.event_date).toLocaleDateString()
                      : 'Date not available'}
                  </p>

                  <p className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-secondary">
                      location_on
                    </span>
                    {event.location}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-outline/15 flex items-center justify-between gap-3">
                  <p className="text-base font-bold text-tertiary">
                    {Number(event.price) === 0
                      ? 'Free'
                      : `₹${event.price}`}
                  </p>

                  <Link
                    to={`/event-details/${event.id}`}
                    className="px-4 py-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 text-xs font-semibold transition-colors"
                  >
                    View Event
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default MyWishlist;