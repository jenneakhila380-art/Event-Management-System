import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getAuthUser, getAuthToken, clearAuthSession, isAuthenticatedUser, AuthUser } from '../utils/auth';
import { useTheme } from '../context/ThemeContext';

export const Navbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(getAuthUser());
  const [isApprovedOrganizer, setIsApprovedOrganizer] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleAuthChange = async () => {
      const current = getAuthUser();
      setUser(current);

      if (!current) {
        setIsApprovedOrganizer(false);
        return;
      }

      if (current.role === 'organizer') {
        setIsApprovedOrganizer(true);
        return;
      }

      setIsApprovedOrganizer(false);

      // Sync latest approval status from backend for attendee accounts
      if (current.role === 'attendee' && current.email && current.email !== 'guest@eventify.com') {
        try {
          const res = await fetch(
            `http://localhost:5001/api/organizers/status?email=${encodeURIComponent(current.email)}`
          );
          if (res.ok) {
            const data = await res.json();
            if (data.application?.status === 'Approved') {
              setIsApprovedOrganizer(true);
              const updatedUser = { ...current, role: 'organizer' };
              localStorage.setItem('eventify_user', JSON.stringify(updatedUser));
              setUser(updatedUser);
              return;
            }
          }

          const token = getAuthToken();
          if (token && token !== 'guest-mock-token' && token !== 'google-mock-token') {
            const meRes = await fetch('http://localhost:5001/api/auth/me', {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (meRes.ok) {
              const meData = await meRes.json();
              if (meData.user?.role === 'organizer') {
                setIsApprovedOrganizer(true);
                localStorage.setItem('eventify_user', JSON.stringify(meData.user));
                setUser(meData.user);
              }
            }
          }
        } catch {
          // Keep current state offline
        }
      }
    };

    window.addEventListener('auth-changed', handleAuthChange);
    window.addEventListener('authChange', handleAuthChange);
    window.addEventListener('storage', handleAuthChange);

    handleAuthChange();

    return () => {
      window.removeEventListener('auth-changed', handleAuthChange);
      window.removeEventListener('authChange', handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
    };
  }, [location.pathname]);

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    setIsApprovedOrganizer(false);
    closeMenu();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="fixed top-0 w-full z-50 bg-white/80 dark:bg-surface-container-lowest/80 backdrop-blur-xl border-b border-gray-200 dark:border-white/5 shadow-sm dark:shadow-[0_1px_8px_rgba(0,0,0,0.4)] transition-colors duration-300">
      <div className="h-20 max-w-[1440px] mx-auto px-6 md:px-12 flex items-center justify-between gap-4">
        {/* Brand & Main Nav */}
        <div className="flex items-center gap-8 lg:gap-12">
          <Link to="/" className="flex items-center gap-2 group" onClick={closeMenu}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-[0_0_15px_rgba(208,188,255,0.4)]">
              <span className="material-symbols-outlined text-white font-bold text-xl">confirmation_number</span>
            </div>
            <span className="font-display text-xl font-extrabold tracking-tight text-gray-900 dark:text-on-surface">
              Event<span className="text-purple-600 dark:text-primary drop-shadow-[0_0_12px_rgba(208,188,255,0.45)]">ify</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link
              to="/"
              className={`transition-colors ${isActive('/') ? 'text-purple-600 dark:text-primary font-semibold' : 'text-gray-600 dark:text-on-surface-variant hover:text-gray-900 dark:hover:text-on-surface'}`}
            >
              Home
            </Link>

            <Link
              to="/events"
              className={`transition-colors ${isActive('/events') ? 'text-purple-600 dark:text-primary font-semibold' : 'text-gray-600 dark:text-on-surface-variant hover:text-gray-900 dark:hover:text-on-surface'}`}
            >
              Explore Events
            </Link>

            <a
              href="/#categories"
              className="text-gray-600 dark:text-on-surface-variant hover:text-gray-900 dark:hover:text-on-surface transition-colors"
            >
              Categories
            </a>

            {isAuthenticatedUser() && (
              <Link
                to="/my-bookings"
                className={`transition-colors ${isActive('/my-bookings') ? 'text-purple-600 dark:text-primary font-semibold' : 'text-gray-600 dark:text-on-surface-variant hover:text-gray-900 dark:hover:text-on-surface'}`}
              >
                My Bookings
              </Link>
            )}
            {isAuthenticatedUser() && (
             <Link
             to="/my-wishlist"
             className={`transition-colors ${isActive('/my-wishlist') ? 'text-purple-600 dark:text-primary font-semibold' : 'text-gray-600 dark:text-on-surface-variant hover:text-gray-900 dark:hover:text-on-surface'}`}
             >
            Wishlist ♥
            </Link>
             )}

            {user && user.email !== 'guest@eventify.com' && user.role !== 'admin' && !isApprovedOrganizer && (
              <Link
                to="/become-organizer"
                className={`transition-colors ${isActive('/become-organizer') ? 'text-purple-600 dark:text-primary font-semibold' : 'text-gray-600 dark:text-on-surface-variant hover:text-purple-600 dark:hover:text-primary'}`}
              >
                Become an Organizer
              </Link>
            )}

            {user && isApprovedOrganizer && (
              <Link
                to="/organizer/dashboard"
                className="transition-colors text-gray-600 dark:text-on-surface-variant hover:text-purple-600 dark:hover:text-primary"
              >
                Organizer Dashboard
              </Link>
            )}

            {user?.role === 'admin' ? (
              <Link
                to="/admin"
                className="transition-colors text-purple-600 dark:text-primary font-semibold"
              >
                Admin
              </Link>
            ) : location.pathname === '/' && (
              <Link
                to="/admin-login"
                className="transition-colors text-gray-600 dark:text-on-surface-variant hover:text-purple-600 dark:hover:text-primary"
              >
                Admin
              </Link>
            )}
          </nav>
        </div>

        {/* Right Action Block */}
        <div className="flex items-center gap-3">
          {/* Light / Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-surface-container dark:hover:bg-surface-container-high border border-gray-200 dark:border-white/5 flex items-center justify-center text-gray-700 dark:text-on-surface transition-all cursor-pointer"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            aria-label="Toggle theme"
          >
            <span className="material-symbols-outlined text-[20px]">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          {user ? (
            <div className="flex items-center gap-3 pl-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center font-bold text-xs text-white ring-1 ring-white/10">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden lg:flex flex-col">
                <span className="text-xs font-semibold text-gray-900 dark:text-on-surface leading-tight">
                  {user.name}
                </span>
                <span className="text-[10px] text-purple-600 dark:text-tertiary-fixed leading-tight capitalize">
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-surface-container dark:hover:bg-surface-container-high text-xs text-gray-600 dark:text-on-surface-variant hover:text-gray-900 dark:hover:text-on-surface transition-colors border border-gray-200 dark:border-white/5"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-surface-container dark:hover:bg-surface-container-high text-xs font-semibold text-gray-700 dark:text-on-surface transition-colors border border-gray-200 dark:border-white/5"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-primary-container to-secondary text-white dark:text-on-primary-container font-semibold text-xs shadow-md hover:scale-[1.02] transition-transform"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={toggleMenu}
            className="md:hidden p-2 rounded-lg bg-gray-100 dark:bg-surface-container text-gray-700 dark:text-on-surface-variant"
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined">{menuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden px-6 py-4 bg-white dark:bg-surface-container-lowest border-b border-gray-200 dark:border-white/5 space-y-3">
          <Link to="/" onClick={closeMenu} className="block text-sm py-1.5 text-gray-800 dark:text-on-surface">Home</Link>
          <Link to="/events" onClick={closeMenu} className="block text-sm py-1.5 text-gray-800 dark:text-on-surface">Explore Events</Link>
          <a href="/#categories" onClick={closeMenu} className="block text-sm py-1.5 text-gray-800 dark:text-on-surface">Categories</a>
          {isAuthenticatedUser() && (
            <Link to="/my-bookings" onClick={closeMenu} className="block text-sm py-1.5 text-gray-800 dark:text-on-surface">My Bookings</Link>
          )}
          {isAuthenticatedUser() && (
          <Link to="/my-wishlist"onClick={closeMenu}className="block text-sm py-1.5 text-gray-800 dark:text-on-surface"> Wishlist ♥ </Link>
          )}
          {user && user.email !== 'guest@eventify.com' && user.role !== 'admin' && !isApprovedOrganizer && (
            <Link to="/become-organizer" onClick={closeMenu} className="block text-sm py-1.5 text-purple-600 dark:text-primary">Become an Organizer</Link>
          )}
          {user && isApprovedOrganizer && (
            <Link to="/organizer/dashboard" onClick={closeMenu} className="block text-sm py-1.5 text-purple-600 dark:text-primary">Organizer Dashboard</Link>
          )}
          {user?.role === 'admin' ? (
            <Link to="/admin" onClick={closeMenu} className="block text-sm py-1.5 text-purple-600 dark:text-primary">Admin Dashboard</Link>
          ) : location.pathname === '/' && (
            <Link
              to="/admin-login"
              onClick={closeMenu}
              className="block text-sm py-1.5 text-purple-600 dark:text-primary"
            >
              Admin
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
