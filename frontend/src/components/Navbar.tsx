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

  const isExplore = location.pathname === '/events';

  return (
    <header className="navbar">
      <Link to="/" className="logo" onClick={closeMenu}>
        Event<span>ify</span>
      </Link>

      <nav className={`nav-links ${menuOpen ? 'active' : ''}`} id="navLinks">
        <Link to="/" className={location.pathname === '/' ? 'active' : ''} onClick={closeMenu}>
          Home
        </Link>
        <Link to="/events" className={isExplore ? 'active' : ''} onClick={closeMenu}>
          Explore Events
        </Link>
        {user && (
          <Link
            to="/my-bookings"
            className={location.pathname === '/my-bookings' ? 'active' : ''}
            onClick={closeMenu}
          >
            My Bookings
          </Link>
        )}
        <a href={isExplore ? "/#categories" : "#categories"} onClick={closeMenu}>
          Categories
        </a>
        <a href={isExplore ? "/#about" : "#about"} onClick={closeMenu}>
          About
        </a>
      </nav>

      <div className="nav-buttons">
        {user?.role === 'organizer' && (
          <Link to="/admin" className="admin-link" style={{ color: '#c084fc', textDecoration: 'none', fontSize: '14px', fontWeight: 600, padding: '8px 12px' }} onClick={closeMenu}>
            ⚡ Admin Panel
          </Link>
        )}
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '14px', color: '#cbd5e1' }}>
              Hi, <strong style={{ color: '#c084fc' }}>{user.name.split(' ')[0]}</strong>
            </span>
            <button
              onClick={handleLogout}
              className="login-btn"
              style={{ cursor: 'pointer', padding: '6px 14px' }}
            >
              Logout
            </button>
          </div>
        ) : (
          <>
            <Link to="/login" className="login-btn" onClick={closeMenu}>
              Login
            </Link>
            <Link to="/register" className="signup-btn" onClick={closeMenu}>
              Get Started
            </Link>
          </>
        )}
      </div>

      <button className="menu-btn" id="menuBtn" onClick={toggleMenu} aria-label="Toggle Navigation">
        {menuOpen ? '✕' : '☰'}
      </button>
    </header>
  );
};
