import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EventCard } from '../components/EventCard';
import { INITIAL_EVENTS } from '../data/mockEvents';
import { API_BASE_URL } from '../config/env';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [featuredEvents, setFeaturedEvents] = useState<any[]>(INITIAL_EVENTS.slice(0, 3));

  React.useEffect(() => {
    fetch(`${API_BASE_URL}/api/events?featured=true`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.events?.length) {
          setFeaturedEvents(data.events);
        }
      })
      .catch(() => {});
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    if (searchLocation.trim()) params.set('location', searchLocation.trim());
    navigate(`/events?${params.toString()}`);
  };

  return (
    <div className="relative pt-24 pb-20 overflow-hidden bg-white dark:bg-background transition-colors duration-300">
      {/* Background Stadium Glow Elements */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-purple-500/10 dark:bg-primary/10 rounded-full blur-[140px]" />
        <div className="absolute top-1/3 right-10 w-[500px] h-[350px] bg-pink-500/10 dark:bg-secondary-container/15 rounded-full blur-[140px]" />
      </div>

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
        {/* HERO SECTION */}
        <section className="pt-6 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7 flex flex-col items-start">
              {/* Eyebrow Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gray-100 dark:bg-surface-container-high/90 border border-gray-200 dark:border-white/5 shadow-sm mb-6">
                <span className="w-2 h-2 rounded-full bg-purple-600 dark:bg-primary animate-pulse" />
                <span className="text-xs font-bold text-gray-800 dark:text-on-surface uppercase tracking-wider">
                  Live Event Experience Platform
                </span>
              </div>

              {/* Bold Headline */}
              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-gray-900 dark:text-on-surface tracking-tight leading-tight mb-6">
                Discover Events. <br />
                <span className="bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-500 dark:from-primary-container dark:via-primary dark:to-secondary bg-clip-text text-transparent">
                  Create Memories.
                </span>
              </h1>

              {/* Subhead */}
              <p className="text-base sm:text-lg text-gray-600 dark:text-on-surface-variant max-w-xl mb-8 leading-relaxed">
                Connect with passionate communities, attend premier tech conferences, and reserve verified passes for unforgettable experiences.
              </p>

              {/* CTAs */}
              <div className="flex items-center gap-4 flex-wrap mb-10">
                <Link
                  to="/events"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-primary-container dark:to-secondary text-white dark:text-on-primary-container font-display font-bold text-sm shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <span>Explore Events</span>
                  <span className="material-symbols-outlined text-sm font-bold">arrow_forward</span>
                </Link>

                <a
                  href="#categories"
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-surface-container-high/70 dark:hover:bg-surface-container-highest text-gray-900 dark:text-on-surface font-semibold text-sm border border-gray-200 dark:border-white/5 transition-all"
                >
                  Learn More
                </a>
              </div>

              {/* Social Proof Stats */}
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-primary/20 border border-purple-300 dark:border-primary/40 flex items-center justify-center text-xs font-bold text-purple-700 dark:text-primary">AR</div>
                  <div className="w-8 h-8 rounded-full bg-pink-100 dark:bg-secondary/20 border border-pink-300 dark:border-secondary/40 flex items-center justify-center text-xs font-bold text-pink-700 dark:text-secondary">SK</div>
                  <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-tertiary/20 border border-emerald-300 dark:border-tertiary/40 flex items-center justify-center text-xs font-bold text-emerald-700 dark:text-tertiary">VK</div>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1 text-emerald-600 dark:text-tertiary text-xs font-semibold">
                    <span className="material-symbols-outlined text-xs">verified</span>
                    <span>Verified community</span>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-on-surface-variant font-medium">
                    Over 12,000+ festival and conference attendees this season
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Showcase Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl bg-gray-50 dark:bg-surface-container/80 border border-gray-200 dark:border-white/10 p-4 shadow-xl dark:shadow-2xl backdrop-blur-xl group hover:scale-[1.01] transition-transform">
                <div className="relative w-full h-72 rounded-2xl overflow-hidden shadow-inner bg-gray-200 dark:bg-surface-container-high">
                  <img
                    src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80"
                    alt="Featured Experience"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 dark:from-surface-container via-transparent to-transparent" />

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-pink-600/90 text-white text-[11px] font-bold tracking-wider">
                      FEATURED EVENT
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/70 backdrop-blur-md text-emerald-400 text-xs font-semibold">
                    <span className="material-symbols-outlined text-sm">groups</span>
                    <span>1,400+ attendees registered</span>
                  </div>
                </div>

                <div className="p-4 space-y-1.5">
                  <span className="text-xs font-bold tracking-wider text-purple-600 dark:text-primary uppercase">
                    Future Tech & AI Summit 2026
                  </span>
                  <h3 className="font-display font-bold text-xl text-gray-900 dark:text-on-surface">
                    Experience Next-Gen Innovation
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-on-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">location_on</span>
                    <span>Arena A • Hyderabad, India</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SEARCH BAR SECTION */}
        <section className="mb-20">
          <form
            onSubmit={handleHeroSearch}
            className="w-full p-2.5 bg-gray-50 dark:bg-surface-container/90 border border-gray-200 dark:border-white/5 rounded-2xl shadow-lg dark:shadow-2xl backdrop-blur-2xl grid grid-cols-1 md:grid-cols-12 gap-3"
          >
            <div className="md:col-span-5 flex items-center gap-3 px-4 py-3 bg-white dark:bg-surface-container-lowest/80 border border-gray-100 dark:border-transparent rounded-xl">
              <span className="material-symbols-outlined text-purple-600 dark:text-primary">search</span>
              <div className="flex flex-col flex-1">
                <label className="text-[10px] text-gray-500 dark:text-outline uppercase tracking-wider font-semibold">
                  What are you looking for?
                </label>
                <input
                  type="text"
                  placeholder="Search events, summits, workshops..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-transparent text-sm text-gray-900 dark:text-on-surface placeholder:text-gray-400 dark:placeholder:text-outline/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-4 flex items-center gap-3 px-4 py-3 bg-white dark:bg-surface-container-lowest/80 border border-gray-100 dark:border-transparent rounded-xl">
              <span className="material-symbols-outlined text-pink-500 dark:text-secondary">location_on</span>
              <div className="flex flex-col flex-1">
                <label className="text-[10px] text-gray-500 dark:text-outline uppercase tracking-wider font-semibold">
                  Location
                </label>
                <input
                  type="text"
                  placeholder="Enter city (e.g. Hyderabad)"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="bg-transparent text-sm text-gray-900 dark:text-on-surface placeholder:text-gray-400 dark:placeholder:text-outline/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-3 flex items-center">
              <button
                type="submit"
                className="w-full h-full min-h-[48px] rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-primary-container dark:to-secondary text-white dark:text-on-primary-container font-bold text-sm shadow-md hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
              >
                <span>Search Events</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>
          </form>
        </section>

        {/* CATEGORIES SECTION (Humanized with Material Icons) */}
        <section id="categories" className="mb-20">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-primary">EXPLORE</span>
              <h2 className="font-display font-extrabold text-2xl md:text-3xl text-gray-900 dark:text-on-surface mt-1">
                Browse by Category
              </h2>
            </div>
            <Link to="/events" className="text-xs font-semibold text-purple-600 dark:text-primary hover:underline flex items-center gap-1">
              <span>View All</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Link
              to="/events?category=music"
              className="p-6 rounded-2xl bg-gray-50 dark:bg-surface-container/70 border border-gray-200 dark:border-white/5 hover:border-purple-400 dark:hover:border-primary/40 hover:scale-[1.02] transition-all flex flex-col items-center text-center group"
            >
              <div className="w-14 h-14 rounded-2xl bg-pink-100 dark:bg-secondary/10 text-pink-600 dark:text-secondary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-2xl">music_note</span>
              </div>
              <h3 className="font-display font-bold text-base text-gray-900 dark:text-on-surface group-hover:text-purple-600 dark:group-hover:text-primary transition-colors">Music</h3>
              <p className="text-xs text-gray-500 dark:text-on-surface-variant mt-1">Live Concerts & Festivals</p>
            </Link>

            <Link
              to="/events?category=technology"
              className="p-6 rounded-2xl bg-gray-50 dark:bg-surface-container/70 border border-gray-200 dark:border-white/5 hover:border-purple-400 dark:hover:border-primary/40 hover:scale-[1.02] transition-all flex flex-col items-center text-center group"
            >
              <div className="w-14 h-14 rounded-2xl bg-purple-100 dark:bg-primary/10 text-purple-600 dark:text-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-2xl">terminal</span>
              </div>
              <h3 className="font-display font-bold text-base text-gray-900 dark:text-on-surface group-hover:text-purple-600 dark:group-hover:text-primary transition-colors">Technology</h3>
              <p className="text-xs text-gray-500 dark:text-on-surface-variant mt-1">Tech Talks & AI Summits</p>
            </Link>

            <Link
              to="/events?category=arts"
              className="p-6 rounded-2xl bg-gray-50 dark:bg-surface-container/70 border border-gray-200 dark:border-white/5 hover:border-purple-400 dark:hover:border-primary/40 hover:scale-[1.02] transition-all flex flex-col items-center text-center group"
            >
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-tertiary/10 text-emerald-600 dark:text-tertiary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-2xl">palette</span>
              </div>
              <h3 className="font-display font-bold text-base text-gray-900 dark:text-on-surface group-hover:text-purple-600 dark:group-hover:text-primary transition-colors">Arts & Culture</h3>
              <p className="text-xs text-gray-500 dark:text-on-surface-variant mt-1">Exhibits & Creative Design</p>
            </Link>

            <Link
              to="/events?category=education"
              className="p-6 rounded-2xl bg-gray-50 dark:bg-surface-container/70 border border-gray-200 dark:border-white/5 hover:border-purple-400 dark:hover:border-primary/40 hover:scale-[1.02] transition-all flex flex-col items-center text-center group"
            >
              <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-primary-container/20 text-indigo-600 dark:text-primary-container flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-2xl">school</span>
              </div>
              <h3 className="font-display font-bold text-base text-gray-900 dark:text-on-surface group-hover:text-purple-600 dark:group-hover:text-primary transition-colors">Education</h3>
              <p className="text-xs text-gray-500 dark:text-on-surface-variant mt-1">Masterclasses & Workshops</p>
            </Link>
          </div>
        </section>

        {/* FEATURED EVENTS SECTION */}
        <section className="mb-20">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-pink-600 dark:text-secondary">RECOMMENDED</span>
              <h2 className="font-display font-extrabold text-2xl md:text-3xl text-gray-900 dark:text-on-surface mt-1">
                Featured Events
              </h2>
            </div>
            <Link to="/events" className="text-xs font-semibold text-purple-600 dark:text-primary hover:underline flex items-center gap-1">
              <span>Explore All</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredEvents.map((event) => (
              <EventCard key={event.id} event={event} variant="home" />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
