import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { EventItem } from '../types/event';
import { getAuthUser, isAuthenticatedUser } from '../utils/auth';

interface EventWithImage extends EventItem {
  image_url?: string | null;
  imageUrl?: string | null;
}

const BACKEND_URL = 'http://localhost:5001';

function EventDetails() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState<EventWithImage | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      setLoading(true);
      setEvent(null);
      setErrorMsg('');

      try {
        if (!eventId || !/^\d+$/.test(eventId)) {
          throw new Error('Invalid event ID.');
        }

        const response = await fetch(
          `${BACKEND_URL}/api/events/${eventId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Event not found.');
        }

        // Backend returns { success: true, event: {...} }
        const eventData = data.event || data;

        if (!eventData || !eventData.id) {
          throw new Error('Invalid event details received from server.');
        }

        setEvent(eventData);
      } catch (error) {
        console.error('Event details error:', error);

        setErrorMsg(
          error instanceof Error
            ? error.message
            : 'Unable to load event details.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [eventId]);

  if (loading) {
    return (
      <div className="pt-32 pb-20 min-h-[60vh] flex flex-col items-center justify-center text-center">
        <span className="material-symbols-outlined text-4xl text-primary animate-spin mb-3">
          progress_activity
        </span>
        <p className="text-sm text-on-surface-variant font-medium">
          Loading event details...
        </p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="pt-32 pb-20 min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
        <span className="material-symbols-outlined text-5xl text-outline mb-3">
          event_busy
        </span>

        <h2 className="text-xl font-bold text-on-surface">
          Event Not Found
        </h2>

        <p className="text-sm text-on-surface-variant mt-1 mb-6">
          {errorMsg || 'The requested event could not be found.'}
        </p>

        <Link
          to="/events"
          className="px-6 py-2.5 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:opacity-90 transition-opacity"
        >
          Back to Explore
        </Link>
      </div>
    );
  }

  const priceNum = Number(event.price);
  const validPrice = Number.isFinite(priceNum) && priceNum >= 0;
  const loggedIn = isAuthenticatedUser();

  const uploadedImage = event.image_url || event.imageUrl;

  const eventImage = uploadedImage
    ? uploadedImage.startsWith('http')
      ? uploadedImage
      : `${BACKEND_URL}${uploadedImage.startsWith('/') ? '' : '/'}${uploadedImage}`
    : '';

  const handleReserveClick = () => {
    if (!event.id) {
      alert('Invalid event ID. Please refresh the page.');
      return;
    }

    if (!loggedIn) {
      navigate('/login', {
        state: {
          from: `/book-ticket/${event.id}`,
          message: 'Please log in with your account to book tickets for this event.',
        },
      });
      return;
    }

    navigate(`/book-ticket/${event.id}`);
  };

  const handleReportSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!reportReason.trim()) return;

    setReporting(true);

    try {
      const user = getAuthUser();

      const response = await fetch(`${BACKEND_URL}/api/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event.id,
          contentTitle: event.title,
          contentType: 'Event',
          reportedBy: user?.email || 'Guest Visitor',
          reason: reportReason.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit report.');
      }

      alert('Thank you. Your report has been sent to the Admin team.');
      setReportReason('');
      setShowReportModal(false);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'Unable to submit report right now.'
      );
    } finally {
      setReporting(false);
    }
  };

  return (
    <div className="relative pt-24 pb-20 min-h-screen">

      {/* Background Glow */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-32 left-1/3 w-[600px] h-[300px] bg-primary/10 rounded-full blur-[140px]" />
        <div className="absolute top-1/2 right-10 w-[450px] h-[300px] bg-secondary-container/15 rounded-full blur-[140px]" />
      </div>

      <div className="max-w-[1280px] mx-auto px-6 md:px-10 relative z-10">

        {/* Breadcrumb */}
        <div className="mb-6">
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-sm">
              arrow_back
            </span>
            <span>Back to all events</span>
          </Link>
        </div>

        {/* Event Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-surface-container/90 border border-outline/10 mb-10 shadow-xl backdrop-blur-xl">

          {eventImage && (
            <div className="w-full h-64 sm:h-80 relative">
              <img
                src={eventImage}
                alt={event.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-black/20 to-transparent" />
            </div>
          )}

          <div className="p-8 sm:p-12">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="px-3 py-1 rounded-full bg-primary/15 text-primary text-xs font-bold uppercase tracking-wider">
                {event.category}
              </span>

              <span className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant text-xs font-medium">
                Verified Event
              </span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-on-surface tracking-tight leading-tight max-w-3xl">
              {event.title}
            </h1>

            <div className="flex flex-wrap items-center gap-6 mt-6 text-sm text-on-surface-variant border-t border-outline/10 pt-6">

              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">
                  calendar_today
                </span>
                <span className="font-medium text-on-surface">
                  {event.event_date}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">
                  location_on
                </span>
                <span className="font-medium text-on-surface">
                  {event.location}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-tertiary">
                  sell
                </span>
                <span className="font-bold text-on-surface">
                  {validPrice
                    ? priceNum === 0
                      ? 'Free Entry'
                      : `₹${priceNum}`
                    : 'Price unavailable'}
                </span>
              </div>

            </div>
          </div>
        </section>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Main Information */}
          <div className="lg:col-span-8 space-y-8">

            <div className="rounded-3xl bg-surface-container/80 border border-outline/10 p-8 backdrop-blur-xl shadow-lg">
              <h2 className="font-display font-bold text-2xl text-on-surface mb-4">
                About This Event
              </h2>

              <p className="text-base text-on-surface-variant leading-relaxed whitespace-pre-line">
                {event.description ||
                  'Join us for this exciting event featuring engaging sessions, activities, and great networking opportunities.'}
              </p>
            </div>

            <div className="rounded-3xl bg-surface-container/80 border border-outline/10 p-8 backdrop-blur-xl shadow-lg">
              <h3 className="font-display font-bold text-xl text-on-surface mb-5">
                Event Highlights
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <div className="flex items-start gap-3 p-4 rounded-2xl bg-surface-container-lowest/60 border border-outline/10">
                  <span className="material-symbols-outlined text-primary text-2xl mt-0.5">
                    verified
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-on-surface">
                      Official Entry Pass
                    </h4>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Instant digital ticket delivery with unique QR verification.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-2xl bg-surface-container-lowest/60 border border-outline/10">
                  <span className="material-symbols-outlined text-secondary text-2xl mt-0.5">
                    group
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-on-surface">
                      Community & Networking
                    </h4>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Connect with other attendees and participants.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-2xl bg-surface-container-lowest/60 border border-outline/10">
                  <span className="material-symbols-outlined text-tertiary text-2xl mt-0.5">
                    schedule
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-on-surface">
                      Event Schedule
                    </h4>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Enjoy the activities and sessions planned for this event.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-2xl bg-surface-container-lowest/60 border border-outline/10">
                  <span className="material-symbols-outlined text-primary-container text-2xl mt-0.5">
                    shield
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-on-surface">
                      Secure Booking
                    </h4>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Book your tickets through Eventify.
                    </p>
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 rounded-3xl bg-surface-container/90 border border-outline/10 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">

              <span className="text-[11px] font-bold uppercase tracking-wider text-outline">
                Ticket Details
              </span>

              <div className="mt-2 mb-6">
                <span className="text-3xl font-display font-extrabold text-primary">
                  {validPrice
                    ? priceNum === 0
                      ? 'Free'
                      : `₹${priceNum}`
                    : 'Unavailable'}
                </span>

                <span className="text-xs text-outline ml-1 font-medium">
                  / attendee
                </span>
              </div>

              <div className="space-y-3.5 pb-6 border-b border-outline/10 text-xs text-on-surface-variant">

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-primary">
                      event_available
                    </span>
                    Status
                  </span>
                  <span className="font-semibold text-tertiary">
                    Registration Open
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-secondary">
                      location_on
                    </span>
                    Venue
                  </span>
                  <span className="font-semibold text-on-surface truncate max-w-[140px] text-right">
                    {event.location}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-outline">
                      calendar_month
                    </span>
                    Date
                  </span>
                  <span className="font-semibold text-on-surface">
                    {event.event_date}
                  </span>
                </div>

              </div>

              <button
                onClick={handleReserveClick}
                disabled={!validPrice}
                className="w-full mt-6 py-3.5 rounded-xl bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-bold text-sm shadow-[0_0_20px_rgba(160,120,255,0.35)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>
                  {loggedIn ? 'Reserve Tickets' : 'Sign in to Book Tickets'}
                </span>
                <span className="material-symbols-outlined text-sm">
                  {loggedIn ? 'arrow_forward' : 'login'}
                </span>
              </button>

              <div className="mt-4 pt-4 border-t border-outline/10 flex items-center justify-center gap-4 text-[11px] text-outline">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs text-tertiary">
                    check_circle
                  </span>
                  Instant Confirmation
                </span>

                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs text-tertiary">
                    lock
                  </span>
                  Secure Checkout
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowReportModal(true)}
                className="w-full mt-4 pt-3 border-t border-outline/10 text-[11px] text-outline hover:text-red-400 flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-xs">
                  flag
                </span>
                <span>Report this event</span>
              </button>

            </div>
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-surface-container p-6 border border-outline/20 shadow-2xl">

            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg text-on-surface">
                Report Event
              </h3>

              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-base">
                  close
                </span>
              </button>
            </div>

            <form onSubmit={handleReportSubmit} className="space-y-4">
              <p className="text-xs text-on-surface-variant">
                Tell our admin team why you are reporting{' '}
                <strong>{event.title}</strong>.
              </p>

              <textarea
                rows={4}
                placeholder="Describe the issue..."
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-outline/20 text-sm text-on-surface focus:outline-none focus:border-primary"
              />

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={reporting}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold text-xs cursor-pointer disabled:opacity-50"
                >
                  {reporting ? 'Submitting...' : 'Submit Report'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-surface-container-high text-on-surface text-xs font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventDetails;