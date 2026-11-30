import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getAuthUser, clearAuthSession, AuthUser } from '../utils/auth';

export const Navbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(getAuthUser());
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleAuthChange = () => {
      setUser(getAuthUser());
    };
    window.addEventListener('authChange', handleAuthChange);
    return () => window.removeEventListener('authChange', handleAuthChange);
  }, []);

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    clearAuthSession();
    closeMenu();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="fixed top-0 w-full z-50 bg-surface-container-lowest/80 backdrop-blur-xl border-b border-white/5 shadow-[0_1px_8px_rgba(0,0,0,0.4)]">
      <div className="h-20 max-w-[1440px] mx-auto px-6 md:px-12 flex items-center justify-between gap-4">
        {/* Brand & Main Nav */}
        <div className="flex items-center gap-8 lg:gap-12">
          <Link to="/" className="flex items-center gap-2 group" onClick={closeMenu}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-[0_0_15px_rgba(208,188,255,0.4)]">
              <span className="material-symbols-outlined text-surface font-bold text-xl">confirmation_number</span>
            </div>
            <span className="font-display text-xl font-extrabold tracking-tight text-on-surface">
              Event<span className="text-primary drop-shadow-[0_0_12px_rgba(208,188,255,0.45)]">ify</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link
              to="/"
              className={`transition-colors ${isActive('/') ? 'text-primary font-semibold' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              Home
            </Link>
            <Link
              to="/events"
              className={`transition-colors ${isActive('/events') ? 'text-primary font-semibold' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              Explore Events
            </Link>
            <a
              href="/#categories"
              className="text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Categories
            </a>
            {user && (
              <Link
                to="/my-bookings"
                className={`transition-colors ${isActive('/my-bookings') ? 'text-primary font-semibold' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                My Bookings
              </Link>
            )}
            {user?.role === 'organizer' && (
              <Link
                to="/admin"
                className={`transition-colors ${isActive('/admin') ? 'text-primary font-semibold' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                Admin Dashboard
              </Link>
            )}
          </nav>
        </div>

        {/* Right side CTAs & User Profile */}
        <div className="flex items-center gap-3">
          {user?.role === 'organizer' && (
            <Link
              to="/admin/add-event"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-semibold text-xs shadow-[0_0_20px_rgba(160,120,255,0.35)] hover:shadow-[0_0_24px_rgba(255,176,205,0.45)] transition-all"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              Host Event
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-3 pl-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center font-bold text-xs text-on-primary ring-1 ring-white/10">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden lg:flex flex-col">
                <span className="text-xs font-semibold text-on-surface leading-tight">
                  {user.name}
                </span>
                <span className="text-[10px] text-tertiary-fixed leading-tight capitalize">
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-xs text-on-surface-variant hover:text-on-surface transition-colors border border-white/5"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-xs font-semibold text-on-surface transition-colors border border-white/5"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-semibold text-xs shadow-[0_0_15px_rgba(160,120,255,0.3)] hover:scale-[1.02] transition-transform"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={toggleMenu}
            className="md:hidden p-2 rounded-lg bg-surface-container text-on-surface-variant"
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined">{menuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden px-6 py-4 bg-surface-container-lowest border-b border-white/5 space-y-3">
          <Link to="/" onClick={closeMenu} className="block text-sm py-1.5 text-on-surface">Home</Link>
          <Link to="/events" onClick={closeMenu} className="block text-sm py-1.5 text-on-surface">Explore Events</Link>
          <a href="/#categories" onClick={closeMenu} className="block text-sm py-1.5 text-on-surface">Categories</a>
          {user && (
            <Link to="/my-bookings" onClick={closeMenu} className="block text-sm py-1.5 text-on-surface">My Bookings</Link>
          )}
          {user?.role === 'organizer' && (
            <Link to="/admin" onClick={closeMenu} className="block text-sm py-1.5 text-primary">Admin Dashboard</Link>
          )}
        </div>
      )}
    </header>
  );
};
