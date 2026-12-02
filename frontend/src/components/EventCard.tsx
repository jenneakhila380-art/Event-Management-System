import React from 'react';
import { EventItem } from '../types/event';
import { Link } from 'react-router-dom';

interface EventCardProps {
  event: EventItem;
  variant?: 'home' | 'explore';
}

interface EventWithImage extends EventItem {
  image_url?: string | null;
  imageUrl?: string | null;
}

const BACKEND_URL = 'http://localhost:5001';

const DEFAULT_IMAGES: Record<string, string> = {
  technology:
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
  music:
    'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80',
  education:
    'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80',
  arts:
    'https://images.unsplash.com/photo-1460661419200-fd4cecdf8a8b?auto=format&fit=crop&w=800&q=80',
  business:
    'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80',
  sports:
    'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=800&q=80',
};

export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const eventWithImage = event as EventWithImage;

  const isFree =
    Number(event.price) === 0 ||
    event.price === '0.00' ||
    event.price === 'Free';

  const priceDisplay = isFree ? 'Free' : `₹${event.price}`;

  const categoryKey = (event.category || 'technology').toLowerCase();

  // Uploaded event image takes priority over category images.
  const uploadedImage =
    eventWithImage.image_url || eventWithImage.imageUrl;

  const fallbackImage =
    DEFAULT_IMAGES[categoryKey] || DEFAULT_IMAGES.technology;

  const eventImage = uploadedImage
    ? uploadedImage.startsWith('http')
      ? uploadedImage
      : `${BACKEND_URL}${uploadedImage.startsWith('/') ? '' : '/'}${uploadedImage}`
    : fallbackImage;

  const handleImageError = (
    e: React.SyntheticEvent<HTMLImageElement>
  ) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = fallbackImage;
  };

  return (
    <article className="group flex flex-col rounded-2xl bg-white dark:bg-surface-container/70 border border-gray-200 dark:border-white/5 hover:border-purple-300 dark:hover:border-primary/40 backdrop-blur-xl overflow-hidden hover:scale-[1.01] transition-all duration-300 shadow-sm hover:shadow-xl dark:shadow-xl">

      {/* Event Image Banner */}
      <div className="relative w-full h-52 overflow-hidden bg-gray-100 dark:bg-surface-container-high">

        <img
          src={eventImage}
          alt={event.title}
          onError={handleImageError}
          className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 dark:from-surface-container via-transparent to-transparent pointer-events-none" />

        {/* Category Tag */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-white/90 dark:bg-surface-container-lowest/90 backdrop-blur-md text-[11px] font-bold tracking-wider text-purple-700 dark:text-primary uppercase border border-gray-200 dark:border-white/5 shadow-sm">
            {event.category}
          </span>
        </div>

        {/* Price Tag */}
        <div className="absolute bottom-3 right-3 px-3 py-1 rounded-lg bg-white/95 dark:bg-surface-container-lowest/90 backdrop-blur-md text-xs font-bold shadow-md">
          <span className={isFree ? 'text-emerald-600 dark:text-tertiary' : 'text-purple-700 dark:text-primary'}>
            {priceDisplay}
          </span>
        </div>
      </div>

      {/* Card Information */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-on-surface-variant font-medium mb-1.5">
            <span className="material-symbols-outlined text-sm text-purple-600 dark:text-primary">
              calendar_today
            </span>
            <span>{event.event_date}</span>
          </div>

          <h3 className="font-display font-bold text-lg text-gray-900 dark:text-on-surface group-hover:text-purple-600 dark:group-hover:text-primary transition-colors line-clamp-1">
            {event.title}
          </h3>

          <p className="text-xs text-gray-500 dark:text-outline flex items-center gap-1.5 mt-1">
            <span className="material-symbols-outlined text-sm">
              location_on
            </span>
            <span>{event.location}</span>
          </p>

          {event.description && (
            <p className="text-xs text-gray-600 dark:text-on-surface-variant/80 mt-2.5 line-clamp-2 leading-relaxed">
              {event.description}
            </p>
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-gray-100 dark:border-white/5 flex items-center justify-between">
          <Link
            to={`/event-details/${event.id}`}
            className="text-xs font-semibold text-purple-600 dark:text-primary hover:text-purple-800 dark:hover:text-white flex items-center gap-1 transition-colors"
          >
            <span>View Details</span>
            <span className="material-symbols-outlined text-sm">
              arrow_forward
            </span>
          </Link>

          <Link
            to={`/book-ticket/${event.id}`}
            className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-primary-container dark:to-secondary text-white dark:text-on-primary-container text-xs font-bold shadow-sm hover:scale-[1.02] transition-all"
          >
            Book Pass
          </Link>
        </div>
      </div>
    </article>
  );
};