import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EventCard } from '../components/EventCard';
import { INITIAL_EVENTS } from '../data/mockEvents';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [featuredEvents, setFeaturedEvents] = useState<any[]>(INITIAL_EVENTS.slice(0, 3));

  React.useEffect(() => {
    fetch('http://localhost:5001/api/events?featured=true')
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
    <div className="relative pt-24 pb-20 overflow-hidden">
      {/* Background Stadium Glow Elements */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-primary/10 rounded-full blur-[140px]" />
        <div className="absolute top-1/3 right-10 w-[500px] h-[350px] bg-secondary-container/15 rounded-full blur-[140px]" />
      </div>

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
        {/* HERO SECTION */}
        <section className="pt-6 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7 flex flex-col items-start">
              {/* Eyebrow Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-high/90 border border-white/5 shadow-md mb-6">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(208,188,255,0.9)]" />
                <span className="text-xs font-bold text-on-surface uppercase tracking-wider">
                  YOUR NEXT EXPERIENCE STARTS HERE
                </span>
              </div>

              {/* Bold Headline */}
              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-on-surface tracking-tight leading-tight mb-6">
                Discover Events. <br />
                <span className="bg-gradient-to-r from-primary-container via-primary to-secondary bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(160,120,255,0.35)]">
                  Create Memories.
                </span>
              </h1>

              {/* Subhead */}
              <p className="text-base sm:text-lg text-on-surface-variant max-w-xl mb-8 leading-relaxed">
                Find exciting concerts, tech summits, creative festivals, and connect with people who share your passions.
              </p>

              {/* CTAs */}
              <div className="flex items-center gap-4 flex-wrap mb-10">
                <Link
                  to="/events"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-display font-bold text-sm shadow-[0_0_30px_rgba(160,120,255,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <span>Explore Events</span>
                  <span className="material-symbols-outlined text-sm font-bold">arrow_forward</span>
                </Link>

                <a
                  href="#categories"
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-surface-container-high/70 hover:bg-surface-container-highest text-on-surface font-semibold text-sm border border-white/5 transition-all"
                >
                  Learn More
                </a>
              </div>

              {/* Social Proof Stats */}
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-xs font-bold text-primary">AR</div>
                  <div className="w-8 h-8 rounded-full bg-secondary/20 border border-secondary/40 flex items-center justify-center text-xs font-bold text-secondary">SK</div>
                  <div className="w-8 h-8 rounded-full bg-tertiary/20 border border-tertiary/40 flex items-center justify-center text-xs font-bold text-tertiary">VK</div>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-0.5 text-tertiary text-xs">
                    ★★★★★
                  </div>
                  <span className="text-xs text-on-surface-variant font-medium">
                    Over 12,000+ festival and conference attendees this season
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Showcase Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl bg-surface-container/80 border border-white/10 p-4 shadow-2xl backdrop-blur-xl group hover:scale-[1.01] transition-transform">
                <div className="relative w-full h-72 rounded-2xl overflow-hidden shadow-inner bg-surface-container-high">
                  <img
                    src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80"
                    alt="Featured Experience"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent" />

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-secondary-container/90 text-on-secondary-container text-[11px] font-bold">
                      🔥 LIVE HEADLINER
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-lg bg-surface-container-lowest/90 backdrop-blur-md text-tertiary text-xs font-semibold">
                    <span className="material-symbols-outlined text-sm">groups</span>
                    <span>1,400+ attending now</span>
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <span className="text-xs font-bold tracking-wider text-primary uppercase">
                    Future Tech & AI Summit 2026
                  </span>
                  <h3 className="font-display font-bold text-xl text-on-surface">
                    Something Amazing is Waiting for You
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    Arena A • Hyderabad, India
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
            className="w-full p-2.5 bg-surface-container/90 border border-white/5 rounded-2xl shadow-2xl backdrop-blur-2xl grid grid-cols-1 md:grid-cols-12 gap-3"
          >
            <div className="md:col-span-5 flex items-center gap-3 px-4 py-3 bg-surface-container-lowest/80 rounded-xl">
              <span className="material-symbols-outlined text-primary">search</span>
              <div className="flex flex-col flex-1">
                <label className="text-[10px] text-outline uppercase tracking-wider font-semibold">
                  What are you looking for?
                </label>
                <input
                  type="text"
                  placeholder="Search events, festivals, tech..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-transparent text-sm text-on-surface placeholder:text-outline/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-4 flex items-center gap-3 px-4 py-3 bg-surface-container-lowest/80 rounded-xl">
              <span className="material-symbols-outlined text-secondary">location_on</span>
              <div className="flex flex-col flex-1">
                <label className="text-[10px] text-outline uppercase tracking-wider font-semibold">
                  Location
                </label>
                <input
                  type="text"
                  placeholder="Enter city (e.g. Hyderabad)"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="bg-transparent text-sm text-on-surface placeholder:text-outline/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-3 flex items-center">
              <button
                type="submit"
                className="w-full h-full min-h-[48px] rounded-xl bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-bold text-sm shadow-[0_0_20px_rgba(160,120,255,0.35)] hover:shadow-[0_0_25px_rgba(255,176,205,0.45)] transition-all flex items-center justify-center gap-2"
              >
                <span>Search Events</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>
          </form>
        </section>

        {/* CATEGORIES SECTION */}
        <section id="categories" className="mb-20">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary">EXPLORE</span>
              <h2 className="font-display font-extrabold text-2xl md:text-3xl text-on-surface mt-1">
                Browse by Category
              </h2>
            </div>
            <Link to="/events" className="text-xs font-semibold text-primary hover:text-white transition-colors flex items-center gap-1">
              <span>View All</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Link
              to="/events?category=music"
              className="p-6 rounded-2xl bg-surface-container/70 border border-white/5 hover:border-primary/40 hover:scale-[1.02] transition-all flex flex-col items-center text-center group"
            >
              <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                🎵
              </div>
              <h3 className="font-display font-bold text-base text-on-surface group-hover:text-primary transition-colors">Music</h3>
              <p className="text-xs text-on-surface-variant mt-1">Concerts & Festivals</p>
            </Link>

            <Link
              to="/events?category=technology"
              className="p-6 rounded-2xl bg-surface-container/70 border border-white/5 hover:border-primary/40 hover:scale-[1.02] transition-all flex flex-col items-center text-center group"
            >
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                💻
              </div>
              <h3 className="font-display font-bold text-base text-on-surface group-hover:text-primary transition-colors">Technology</h3>
              <p className="text-xs text-on-surface-variant mt-1">Tech Talks & AI Summits</p>
            </Link>

            <Link
              to="/events?category=arts"
              className="p-6 rounded-2xl bg-surface-container/70 border border-white/5 hover:border-primary/40 hover:scale-[1.02] transition-all flex flex-col items-center text-center group"
            >
              <div className="w-14 h-14 rounded-2xl bg-tertiary/10 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                🎨
              </div>
              <h3 className="font-display font-bold text-base text-on-surface group-hover:text-primary transition-colors">Arts</h3>
              <p className="text-xs text-on-surface-variant mt-1">Creative Exhibits</p>
            </Link>

            <Link
              to="/events?category=education"
              className="p-6 rounded-2xl bg-surface-container/70 border border-white/5 hover:border-primary/40 hover:scale-[1.02] transition-all flex flex-col items-center text-center group"
            >
              <div className="w-14 h-14 rounded-2xl bg-primary-container/20 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                🎓
              </div>
              <h3 className="font-display font-bold text-base text-on-surface group-hover:text-primary transition-colors">Education</h3>
              <p className="text-xs text-on-surface-variant mt-1">Workshops & Bootcamps</p>
            </Link>
          </div>
        </section>

        {/* FEATURED EVENTS SECTION */}
        <section className="mb-20">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-secondary">DON'T MISS OUT</span>
              <h2 className="font-display font-extrabold text-2xl md:text-3xl text-on-surface mt-1">
                Featured Events
              </h2>
            </div>
            <Link to="/events" className="text-xs font-semibold text-primary hover:text-white transition-colors flex items-center gap-1">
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
