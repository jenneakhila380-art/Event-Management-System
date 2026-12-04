import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  getAuthUser,
  getAuthToken,
  clearAuthSession,
  isAuthenticatedUser,
  AuthUser
} from '../utils/auth';
import { useTheme } from '../context/ThemeContext';

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export const Navbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(getAuthUser());
  const [isApprovedOrganizer, setIsApprovedOrganizer] = useState(false);

  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      const token = getAuthToken();

      if (
        !token ||
        token === 'guest-mock-token' ||
        token === 'google-mock-token'
      ) {
        setNotifications([]);
        setUnreadCount(0);
        return;
      }

      try {
        const response = await fetch(
          'http://localhost:5001/api/notifications',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          setNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount || 0);
        }
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      }
    };

    fetchNotifications();

    const interval = window.setInterval(fetchNotifications, 30000);

    return () => window.clearInterval(interval);
  }, [user, location.pathname]);

  // Sync authentication and organizer status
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

      if (
        current.role === 'attendee' &&
        current.email &&
        current.email !== 'guest@eventify.com'
      ) {
        try {
          const res = await fetch(
            `http://localhost:5001/api/organizers/status?email=${encodeURIComponent(current.email)}`
          );

          if (res.ok) {
            const data = await res.json();

            if (data.application?.status === 'Approved') {
              setIsApprovedOrganizer(true);

              const updatedUser = {
                ...current,
                role: 'organizer'
              };

              localStorage.setItem(
                'eventify_user',
                JSON.stringify(updatedUser)
              );

              setUser(updatedUser);
              return;
            }
          }

          const token = getAuthToken();

          if (
            token &&
            token !== 'guest-mock-token' &&
            token !== 'google-mock-token'
          ) {
            const meRes = await fetch(
              'http://localhost:5001/api/auth/me',
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            if (meRes.ok) {
              const meData = await meRes.json();

              if (meData.user?.role === 'organizer') {
                setIsApprovedOrganizer(true);

                localStorage.setItem(
                  'eventify_user',
                  JSON.stringify(meData.user)
                );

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

  // Mark notification as read
  const markAsRead = async (id: number) => {
    try {
      const token = getAuthToken();

      const response = await fetch(
        `http://localhost:5001/api/notifications/${id}/read`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const selected = notifications.find(
          (notification) => notification.id === id
        );

        setNotifications((previous) =>
          previous.map((notification) =>
            notification.id === id
              ? { ...notification, is_read: true }
              : notification
          )
        );

        if (selected && !selected.is_read) {
          setUnreadCount((previous) => Math.max(0, previous - 1));
        }
      }
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  // Delete notification
  const deleteNotification = async (id: number) => {
    try {
      const token = getAuthToken();

      const response = await fetch(
        `http://localhost:5001/api/notifications/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const selected = notifications.find(
          (notification) => notification.id === id
        );

        setNotifications((previous) =>
          previous.filter((notification) => notification.id !== id)
        );

        if (selected && !selected.is_read) {
          setUnreadCount((previous) => Math.max(0, previous - 1));
        }
      }
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    setIsApprovedOrganizer(false);
    setNotifications([]);
    setUnreadCount(0);
    setShowNotifications(false);
    closeMenu();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
<<<<<<< Updated upstream
    <header className="fixed top-0 w-full z-50 bg-white/80 dark:bg-surface-container-lowest/80 backdrop-blur-xl border-b border-gray-200 dark:border-white/5 shadow-sm dark:shadow-[0_1px_8px_rgba(0,0,0,0.4)] transition-colors duration-300">

=======
    <header className="fixed top-0 w-full z-50 bg-white/95 dark:bg-[#0b0f1d]/95 backdrop-blur-xl border-b border-gray-200 dark:border-white/10 shadow-sm dark:shadow-[0_2px_16px_rgba(0,0,0,0.6)] transition-colors duration-300">
>>>>>>> Stashed changes
      <div className="h-20 max-w-[1440px] mx-auto px-6 md:px-12 flex items-center justify-between gap-4">

        {/* Brand & Main Nav */}
<<<<<<< Updated upstream
        <div className="flex items-center gap-5 xl:gap-8 min-w-0">

          <Link to="/" className="flex items-center gap-2 group" onClick={closeMenu}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-[0_0_15px_rgba(208,188,255,0.4)]">
              <span className="material-symbols-outlined text-white font-bold text-xl">
                confirmation_number
              </span>
            </div>

            <span className="font-display text-xl font-extrabold tracking-tight text-gray-900 dark:text-on-surface">
              Event<span className="text-purple-600 dark:text-primary drop-shadow-[0_0_12px_rgba(208,188,255,0.45)]">ify</span>
            </span>
          </Link>

          <nav className="flex items-center gap-4 text-[13px] font-medium whitespace-nowrap">

=======
        <div className="flex items-center gap-8 lg:gap-12">
          <Link to="/" className="flex items-center gap-2 group shrink-0" onClick={closeMenu}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#7c3aed] to-[#db2777] dark:from-[#a078ff] dark:to-[#ffb0cd] flex items-center justify-center shadow-[0_0_15px_rgba(160,120,255,0.4)]">
              <span className="material-symbols-outlined text-white font-bold text-xl">confirmation_number</span>
            </div>
            <span className="font-display text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              Event<span className="text-purple-600 dark:text-[#d0bcff]">ify</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-medium whitespace-nowrap">
>>>>>>> Stashed changes
            <Link
              to="/"
              className={`transition-colors ${isActive('/') ? 'text-purple-600 dark:text-[#d0bcff] font-semibold' : 'text-gray-700 dark:text-slate-200 hover:text-purple-600 dark:hover:text-white'}`}
            >
              Home
            </Link>

            <Link
              to="/events"
              className={`transition-colors ${isActive('/events') ? 'text-purple-600 dark:text-[#d0bcff] font-semibold' : 'text-gray-700 dark:text-slate-200 hover:text-purple-600 dark:hover:text-white'}`}
            >
              Explore Events
            </Link>

            <a
              href="/#categories"
              className="text-gray-700 dark:text-slate-200 hover:text-purple-600 dark:hover:text-white transition-colors"
            >
              Categories
            </a>

            {isAuthenticatedUser() && (
              <Link
                to="/my-bookings"
                className={`transition-colors ${isActive('/my-bookings') ? 'text-purple-600 dark:text-[#d0bcff] font-semibold' : 'text-gray-700 dark:text-slate-200 hover:text-purple-600 dark:hover:text-white'}`}
              >
                My Bookings
              </Link>
            )}

            {isAuthenticatedUser() && (
              <Link
                to="/my-wishlist"
<<<<<<< Updated upstream
                className={`transition-colors ${isActive('/my-wishlist') ? 'text-purple-600 dark:text-primary font-semibold' : 'text-gray-600 dark:text-on-surface-variant hover:text-gray-900 dark:hover:text-on-surface'}`}
              >
                Wishlist ♥
=======
                className={`inline-flex items-center gap-1 transition-colors ${isActive('/my-wishlist') ? 'text-purple-600 dark:text-[#d0bcff] font-semibold' : 'text-gray-700 dark:text-slate-200 hover:text-purple-600 dark:hover:text-white'}`}
              >
                <span className="material-symbols-outlined text-[16px] text-pink-500 dark:text-[#ffb0cd]">favorite</span>
                <span>Wishlist</span>
>>>>>>> Stashed changes
              </Link>
            )}

            {user && user.email !== 'guest@eventify.com' && user.role !== 'admin' && !isApprovedOrganizer && (
              <Link
                to="/become-organizer"
                className={`transition-colors ${isActive('/become-organizer') ? 'text-purple-600 dark:text-[#d0bcff] font-semibold' : 'text-gray-700 dark:text-slate-200 hover:text-purple-600 dark:hover:text-[#d0bcff]'}`}
              >
                Become an Organizer
              </Link>
            )}

            {user && isApprovedOrganizer && (
              <Link
                to="/organizer/dashboard"
                className={`transition-colors ${isActive('/organizer/dashboard') ? 'text-purple-600 dark:text-[#d0bcff] font-semibold' : 'text-gray-700 dark:text-slate-200 hover:text-purple-600 dark:hover:text-[#d0bcff]'}`}
              >
                Organizer Dashboard
              </Link>
            )}

            {user?.role === 'admin' ? (
              <Link
                to="/admin"
                className="transition-colors text-purple-600 dark:text-[#d0bcff] font-semibold"
              >
                Admin
              </Link>
            ) : location.pathname === '/' && (
              <Link
                to="/admin-login"
                className="transition-colors text-gray-700 dark:text-slate-200 hover:text-purple-600 dark:hover:text-[#d0bcff]"
              >
                Admin
              </Link>
            )}

          </nav>
        </div>

        {/* Right Action Block */}
<<<<<<< Updated upstream
        <div className="flex items-center gap-3">

          {/* Notifications Bell */}
          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-surface-container dark:hover:bg-surface-container-high border border-gray-200 dark:border-white/5 flex items-center justify-center text-gray-700 dark:text-on-surface"
                aria-label="Notifications"
              >
                <span className="material-symbols-outlined">
                  notifications
                </span>

                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-12 w-80 max-h-96 overflow-y-auto rounded-xl bg-white dark:bg-surface-container border border-gray-200 dark:border-white/10 shadow-xl z-[100] p-3">

                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-sm text-gray-900 dark:text-on-surface">
                      Notifications
                    </h3>

                    <span className="text-xs text-gray-500">
                      {unreadCount} unread
                    </span>
                  </div>

                  {notifications.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-6">
                      No notifications yet
                    </p>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className="border-b border-gray-200 dark:border-white/10 py-3"
                      >
                        <p className="text-sm font-semibold text-gray-900 dark:text-on-surface">
                          {notification.title}
                        </p>

                        <p className="text-xs text-gray-600 dark:text-on-surface-variant mt-1">
                          {notification.message}
                        </p>

                        {!notification.is_read && (
                          <button
                            type="button"
                            onClick={() => markAsRead(notification.id)}
                            className="text-[11px] text-purple-600 dark:text-primary hover:underline mt-2"
                          >
                            Mark as read
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => deleteNotification(notification.id)}
                          className="text-[11px] text-red-500 hover:underline mt-2 ml-3"
                        >
                          Delete
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

=======
        <div className="flex items-center gap-3 shrink-0">
>>>>>>> Stashed changes
          {/* Light / Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-[#1c1f2d] dark:hover:bg-[#262938] border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-700 dark:text-amber-300 transition-all cursor-pointer"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            aria-label="Toggle theme"
          >
            <span className="material-symbols-outlined text-[20px]">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          {user ? (
<<<<<<< Updated upstream
            <div className="flex items-center gap-3 pl-2">

              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center font-bold text-xs text-white ring-1 ring-white/10">
=======
            <div className="flex items-center gap-3 pl-1">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#7c3aed] to-[#db2777] flex items-center justify-center font-bold text-xs text-white ring-1 ring-white/20">
>>>>>>> Stashed changes
                {user.name.charAt(0).toUpperCase()}
              </div>

              <div className="hidden lg:flex flex-col">
                <span className="text-xs font-semibold text-gray-900 dark:text-white leading-tight">
                  {user.name}
                </span>
<<<<<<< Updated upstream

                <span className="text-[10px] text-purple-600 dark:text-tertiary-fixed leading-tight capitalize">
=======
                <span className="text-[10px] text-purple-600 dark:text-[#4de082] leading-tight capitalize">
>>>>>>> Stashed changes
                  {user.role}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-[#1c1f2d] dark:hover:bg-[#262938] text-xs text-gray-700 dark:text-slate-200 hover:text-gray-900 dark:hover:text-white transition-colors border border-gray-200 dark:border-white/10 cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-[#1c1f2d] dark:hover:bg-[#262938] text-xs font-semibold text-gray-700 dark:text-slate-100 transition-colors border border-gray-200 dark:border-white/10"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#8b5cf6] to-[#db2777] text-white font-semibold text-xs shadow-md hover:scale-[1.02] transition-transform"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={toggleMenu}
            className="lg:hidden p-2 rounded-lg bg-gray-100 dark:bg-[#1c1f2d] text-gray-700 dark:text-slate-200 border border-gray-200 dark:border-white/10"
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined">
              {menuOpen ? 'close' : 'menu'}
            </span>
          </button>

        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
<<<<<<< Updated upstream
        <div className="md:hidden px-6 py-4 bg-white dark:bg-surface-container-lowest border-b border-gray-200 dark:border-white/5 space-y-3">

          <Link to="/" onClick={closeMenu} className="block text-sm py-1.5 text-gray-800 dark:text-on-surface">
            Home
          </Link>

          <Link to="/events" onClick={closeMenu} className="block text-sm py-1.5 text-gray-800 dark:text-on-surface">
            Explore Events
          </Link>

          <a href="/#categories" onClick={closeMenu} className="block text-sm py-1.5 text-gray-800 dark:text-on-surface">
            Categories
          </a>

          {isAuthenticatedUser() && (
            <Link to="/my-bookings" onClick={closeMenu} className="block text-sm py-1.5 text-gray-800 dark:text-on-surface">
              My Bookings
            </Link>
=======
        <div className="lg:hidden px-6 py-4 bg-white dark:bg-[#0b0f1d] border-b border-gray-200 dark:border-white/10 space-y-3">
          <Link to="/" onClick={closeMenu} className="block text-sm py-1.5 text-gray-800 dark:text-slate-100">Home</Link>
          <Link to="/events" onClick={closeMenu} className="block text-sm py-1.5 text-gray-800 dark:text-slate-100">Explore Events</Link>
          <a href="/#categories" onClick={closeMenu} className="block text-sm py-1.5 text-gray-800 dark:text-slate-100">Categories</a>
          {isAuthenticatedUser() && (
            <Link to="/my-bookings" onClick={closeMenu} className="block text-sm py-1.5 text-gray-800 dark:text-slate-100">My Bookings</Link>
>>>>>>> Stashed changes
          )}

          {isAuthenticatedUser() && (
<<<<<<< Updated upstream
            <Link to="/my-wishlist" onClick={closeMenu} className="block text-sm py-1.5 text-gray-800 dark:text-on-surface">
              Wishlist ♥
=======
            <Link to="/my-wishlist" onClick={closeMenu} className="flex items-center gap-1.5 text-sm py-1.5 text-gray-800 dark:text-slate-100">
              <span className="material-symbols-outlined text-[16px] text-pink-500 dark:text-[#ffb0cd]">favorite</span>
              <span>Wishlist</span>
>>>>>>> Stashed changes
            </Link>
          )}

          {user && user.email !== 'guest@eventify.com' && user.role !== 'admin' && !isApprovedOrganizer && (
<<<<<<< Updated upstream
            <Link to="/become-organizer" onClick={closeMenu} className="block text-sm py-1.5 text-purple-600 dark:text-primary">
              Become an Organizer
            </Link>
=======
            <Link to="/become-organizer" onClick={closeMenu} className="block text-sm py-1.5 text-purple-600 dark:text-[#d0bcff]">Become an Organizer</Link>
>>>>>>> Stashed changes
          )}

          {user && isApprovedOrganizer && (
<<<<<<< Updated upstream
            <Link to="/organizer/dashboard" onClick={closeMenu} className="block text-sm py-1.5 text-purple-600 dark:text-primary">
              Organizer Dashboard
            </Link>
=======
            <Link to="/organizer/dashboard" onClick={closeMenu} className="block text-sm py-1.5 text-purple-600 dark:text-[#d0bcff]">Organizer Dashboard</Link>
>>>>>>> Stashed changes
          )}

          {user?.role === 'admin' ? (
<<<<<<< Updated upstream
            <Link to="/admin" onClick={closeMenu} className="block text-sm py-1.5 text-purple-600 dark:text-primary">
              Admin Dashboard
            </Link>
=======
            <Link to="/admin" onClick={closeMenu} className="block text-sm py-1.5 text-purple-600 dark:text-[#d0bcff]">Admin Dashboard</Link>
>>>>>>> Stashed changes
          ) : location.pathname === '/' && (
            <Link
              to="/admin-login"
              onClick={closeMenu}
              className="block text-sm py-1.5 text-purple-600 dark:text-[#d0bcff]"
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