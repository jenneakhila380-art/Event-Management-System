import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EventCard } from '../components/EventCard';
import { INITIAL_EVENTS } from '../data/mockEvents';
import { EventItem } from '../types/event';

const CATEGORIES = [
  { id: 'all', label: 'All Events', icon: 'apps' },
  { id: 'technology', label: 'Technology', icon: 'terminal' },
  { id: 'music', label: 'Music', icon: 'graphic_eq' },
  { id: 'education', label: 'Education', icon: 'school' },
  { id: 'arts', label: 'Arts', icon: 'palette' },
  { id: 'business', label: 'Business', icon: 'trending_up' },
];

export const ExploreEvents: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [events, setEvents] = useState<EventItem[]>(INITIAL_EVENTS);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [locationTerm, setLocationTerm] = useState(searchParams.get('location') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [priceFilter, setPriceFilter] = useState('all');
  const [sortOption, setSortOption] = useState('default');

  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat) setSelectedCategory(cat.toLowerCase());
    const search = searchParams.get('search');
    if (search) setSearchTerm(search);
    const loc = searchParams.get('location');
    if (loc) setLocationTerm(loc);
  }, [searchParams]);

  useEffect(() => {
    fetch('http://localhost:5001/api/events')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.events?.length) {
          setEvents(data.events);
        }
      })
      .catch(() => {});
  }, []);

  const filteredEvents = useMemo(() => {
    const sTerm = searchTerm.toLowerCase().trim();
    const lTerm = locationTerm.toLowerCase().trim();

    return events
      .filter((event) => {
        const title = (event.title || '').toLowerCase();
        const category = (event.category || '').toLowerCase();
        const desc = (event.description || '').toLowerCase();
        const loc = (event.location || '').toLowerCase();

        const matchesSearch = !sTerm || title.includes(sTerm) || category.includes(sTerm) || desc.includes(sTerm);
        const matchesLocation = !lTerm || loc.includes(lTerm);
        const matchesCategory = selectedCategory === 'all' || category === selectedCategory.toLowerCase();

        const numPrice = Number(event.price);
        let matchesPrice = true;
        if (priceFilter === 'free') matchesPrice = numPrice === 0;
        if (priceFilter === 'paid') matchesPrice = numPrice > 0;

        return matchesSearch && matchesLocation && matchesCategory && matchesPrice;
      })
      .sort((a, b) => {
        if (sortOption === 'price-low') return Number(a.price) - Number(b.price);
        if (sortOption === 'price-high') return Number(b.price) - Number(a.price);
        if (sortOption === 'name') return a.title.localeCompare(b.title);
        return 0;
      });
  }, [events, searchTerm, locationTerm, selectedCategory, priceFilter, sortOption]);

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category);
    const params = new URLSearchParams(searchParams);
    if (category === 'all') params.delete('category');
    else params.set('category', category);
    setSearchParams(params);
  };

  return (
    <div className="relative pt-24 pb-20 min-h-screen">
      {/* Background Stadium Glow Elements */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-32 left-1/3 w-[700px] h-[350px] bg-primary/10 rounded-full blur-[140px]" />
        <div className="absolute top-1/2 right-10 w-[500px] h-[350px] bg-secondary-container/15 rounded-full blur-[140px]" />
      </div>

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
        {/* Header Block */}
        <section className="pt-6 pb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high/80 text-xs font-bold text-on-surface-variant mb-4 border border-outline/15">
            <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />
            <span>CURATED DISCOVERIES • LIVE CALENDAR</span>
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-on-surface tracking-tight leading-tight mb-4">
            Explore <span className="bg-gradient-to-r from-primary via-primary-container to-secondary bg-clip-text text-transparent">Amazing Events</span>
          </h1>
          <p className="text-base text-on-surface-variant max-w-2xl">
            Discover concerts, workshops, conferences, and unforgettable experiences happening around you.
          </p>
        </section>

        {/* Integrated High-Precision Search Box */}
        <section className="mb-8">
          <div className="w-full p-2.5 bg-surface-container/90 border border-outline/15 rounded-2xl shadow-xl backdrop-blur-2xl grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 flex items-center gap-3 px-4 py-3 bg-surface-container-lowest/80 rounded-xl border border-outline/10">
              <span className="material-symbols-outlined text-primary">search</span>
              <div className="flex flex-col flex-1">
                <label className="text-[10px] text-outline uppercase tracking-wider font-semibold">Search Keywords</label>
                <input
                  type="text"
                  placeholder="Search by event title, artist, or tags..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-transparent text-sm text-on-surface placeholder:text-outline/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-4 flex items-center gap-3 px-4 py-3 bg-surface-container-lowest/80 rounded-xl border border-outline/10">
              <span className="material-symbols-outlined text-secondary">location_on</span>
              <div className="flex flex-col flex-1">
                <label className="text-[10px] text-outline uppercase tracking-wider font-semibold">Location / City</label>
                <input
                  type="text"
                  placeholder="Enter city (e.g. Hyderabad)"
                  value={locationTerm}
                  onChange={(e) => setLocationTerm(e.target.value)}
                  className="bg-transparent text-sm text-on-surface placeholder:text-outline/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-2 flex items-center">
              <button
                type="button"
                className="w-full h-full min-h-[48px] rounded-xl bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-bold text-sm shadow-[0_0_20px_rgba(160,120,255,0.35)] flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform"
              >
                <span>Filter</span>
                <span className="material-symbols-outlined text-sm">tune</span>
              </button>
            </div>
          </div>
        </section>

        {/* Category Pills Slider */}
        <section className="mb-8 overflow-x-auto pb-2 scrollbar-none">
          <div className="flex items-center gap-2.5 min-w-max">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-all border ${
                    active
                      ? 'bg-gradient-to-r from-primary-container to-secondary text-on-primary-container border-transparent shadow-[0_0_15px_rgba(160,120,255,0.4)]'
                      : 'bg-surface-container/70 text-on-surface-variant hover:text-on-surface border-outline/15 hover:border-outline/30'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Toolbar: Count & Sort */}
        <div className="flex items-center justify-between gap-4 mb-8 pt-4 border-t border-outline/15">
          <div className="text-xs font-semibold text-on-surface-variant">
            Showing <span className="text-primary font-bold text-sm">{filteredEvents.length}</span> live events
          </div>

          <div className="flex items-center gap-3">
            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-surface-container border border-outline/15 text-xs text-on-surface focus:outline-none cursor-pointer"
            >
              <option value="all">All Prices</option>
              <option value="free">Free Events</option>
              <option value="paid">Paid Events</option>
            </select>

            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="px-3 py-2 rounded-xl bg-surface-container border border-outline/15 text-xs text-on-surface focus:outline-none cursor-pointer"
            >
              <option value="default">Sort: Default</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Event Name</option>
            </select>
          </div>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <EventCard key={event.id} event={event} variant="explore" />
          ))}
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center py-20 bg-surface-container/40 rounded-3xl border border-white/5 mt-6">
            <span className="material-symbols-outlined text-5xl text-outline mb-3">search_off</span>
            <h3 className="font-display font-bold text-xl text-on-surface">No Events Found</h3>
            <p className="text-xs text-on-surface-variant mt-1 max-w-sm mx-auto">
              We couldn't find any events matching your criteria. Try adjusting your search keywords or filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
