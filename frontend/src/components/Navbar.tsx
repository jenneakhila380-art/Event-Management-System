import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  getAuthUser,
  clearAuthSession,
  AuthUser
} from '../utils/auth';

export const Navbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(getAuthUser());
  const [isApprovedOrganizer, setIsApprovedOrganizer] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Update login status
  useEffect(() => {
    const handleAuthChange = () => {
      setUser(getAuthUser());
    };

    window.addEventListener('authChange', handleAuthChange);

    return () => {
      window.removeEventListener('authChange', handleAuthChange);
    };
  }, []);

  // Check organizer approval
  useEffect(() => {
    const checkOrganizerStatus = () => {
      try {
        const applications = JSON.parse(
          localStorage.getItem('organizerApplications') || '[]'
        );

        const approved = applications.some(
          (application: { email: string; status: string }) =>
            application.email?.toLowerCase() ===
              user?.email?.toLowerCase() &&
            application.status?.toLowerCase() === 'approved'
        );

        setIsApprovedOrganizer(approved);
      } catch (error) {
        console.error('Organizer status error:', error);
        setIsApprovedOrganizer(false);
      }
    };

    checkOrganizerStatus();

    window.addEventListener('storage', checkOrganizerStatus);

    return () => {
      window.removeEventListener('storage', checkOrganizerStatus);
    };
  }, [user]);

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    setIsApprovedOrganizer(false);
    closeMenu();
    navigate('/login');
  };

  const isExplore = location.pathname === '/events';

  return (
    <header className="navbar">

      {/* Logo */}
      <Link to="/" className="logo" onClick={closeMenu}>
        Event<span>ify</span>
      </Link>

      {/* Navigation Links */}
      <nav
        className={`nav-links ${menuOpen ? 'active' : ''}`}
        id="navLinks"
      >

        <Link
          to="/"
          className={location.pathname === '/' ? 'active' : ''}
          onClick={closeMenu}
        >
          Home
        </Link>

        <Link
          to="/events"
          className={isExplore ? 'active' : ''}
          onClick={closeMenu}
        >
          Explore Events
        </Link>

        {user && (
          <Link
            to="/my-bookings"
            className={
              location.pathname === '/my-bookings' ? 'active' : ''
            }
            onClick={closeMenu}
          >
            My Bookings
          </Link>
        )}

        {user && isApprovedOrganizer && (
          <Link
            to="/organizer/dashboard"
            className={
              location.pathname.startsWith('/organizer')
                ? 'active'
                : ''
            }
            onClick={closeMenu}
          >
            Organizer Dashboard
          </Link>
        )}

        <a
          href={isExplore ? '/#categories' : '#categories'}
          onClick={closeMenu}
        >
          Categories
        </a>

        <a
          href={isExplore ? '/#about' : '#about'}
          onClick={closeMenu}
        >
          About
        </a>

      </nav>

      {/* Navbar Buttons */}
      <div className="nav-buttons">

        <Link to="/admin" onClick={closeMenu}>
          Admin
        </Link>

        <Link
          to="/login"
          className="login-btn"
          onClick={closeMenu}
        >
          Login
        </Link>

        <Link
          to="/register"
          className="signup-btn"
          onClick={closeMenu}
        >
          Get Started
        </Link>

        {user && (
          <button
            onClick={handleLogout}
            className="login-btn"
            style={{
              cursor: 'pointer',
              padding: '6px 14px'
            }}
          >
            Logout
          </button>
        )}

      </div>

      {/* Mobile Menu Button */}
      <button
        className="menu-btn"
        id="menuBtn"
        onClick={toggleMenu}
        aria-label="Toggle Navigation"
      >
        {menuOpen ? '✕' : '☰'}
      </button>

    </header>
  );
};

export default Navbar;