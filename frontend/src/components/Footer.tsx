import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-outline/15 bg-surface-container-lowest/80 text-on-surface-variant transition-colors">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-primary text-2xl">confirmation_number</span>
              <span className="font-display font-black text-xl text-on-surface tracking-tight">
                EVENT<span className="text-secondary">IFY</span>
              </span>
            </Link>
            <p className="text-xs text-on-surface-variant max-w-sm leading-relaxed">
              Discover concerts, technology summits, art exhibitions, and masterclasses happening around you.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-on-surface mb-3">Explore</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/events" className="hover:text-primary transition-colors">All Events</Link>
              </li>
              <li>
                <Link to="/events?category=technology" className="hover:text-primary transition-colors">Technology</Link>
              </li>
              <li>
                <Link to="/events?category=music" className="hover:text-primary transition-colors">Music & Concerts</Link>
              </li>
              <li>
                <Link to="/events?category=education" className="hover:text-primary transition-colors">Workshops & Education</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-on-surface mb-3">Account</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/my-bookings" className="hover:text-primary transition-colors">My Bookings</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-primary transition-colors">Sign In</Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-primary transition-colors">Create Account</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-outline/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-outline">
          <p>© 2026 Eventify Platform. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-on-surface transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-on-surface transition-colors">Terms of Service</Link>
            <Link to="/cookies" className="hover:text-on-surface transition-colors">Cookie Policy</Link>
            <span className="hover:text-on-surface cursor-pointer transition-colors">Support</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
