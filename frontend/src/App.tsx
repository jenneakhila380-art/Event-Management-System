import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import  Navbar  from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';

import { Home } from './pages/Home';
import { ExploreEvents } from './pages/ExploreEvents';
import EventDetails from './pages/EventDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import BookTicket from './pages/BookTicket';
import MyBookings from './pages/MyBookings';
import BookingConfirmation from './pages/BookingConfirmation';
import Payment from './pages/Payment';

import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AddEvent from './pages/AddEvent';
import ManageUsers from './pages/ManageUsers';
import ManageEvents from './pages/ManageEvents';
import ManageOrganizers from './pages/ManageOrganizers';
import ManageCategories from './pages/ManageCategories';
import ManagePayments from './pages/ManagePayments';
import ReportedContent from './pages/ReportedContent';
import AdminQRScanner from './pages/AdminQRScanner'

import OrganizerRegister from './pages/OrganizerRegister';
import BecomeOrganizer from './pages/BecomeOrganizer';
import OrganizerDashboard from './pages/OrganizerDashboard';
import OrganizerAddEvent from './pages/OrganizerAddEvent';
import ManageMyEvents from './pages/ManageMyEvents';
import EditOrganizerEvent from './pages/EditOrganizerEvents';
import OrganizerAttendees from './pages/OrganizerAttendees';
import OrganizerBookings from './pages/OrganizerBookings';
import OrganizerReports from './pages/OrganizerReports';

import MyWishlist from './pages/MyWishlist';
import ManageCancellations from './pages/ManageCancellations';
import Reports from './pages/Reports';
import AccountSecurity from './pages/AccountSecurity';
import PrivacyPolicy from './pages/legal/PrivacyPolicy';
import TermsOfService from './pages/legal/TermsOfService';
import CookiePolicy from './pages/legal/CookiePolicy';
import { CookieConsent } from './components/CookieConsent';

export const App: React.FC = () => {
  const location = useLocation();
  const isDashboardRoute = location.pathname.startsWith('/admin') || location.pathname.startsWith('/organizer/');

  return (
    <div className="app-container">
      {!isDashboardRoute && <Navbar />}

      <main>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<ExploreEvents />} />

          <Route
            path="/event-details/:eventId"
            element={<EventDetails />}
          />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/book-ticket/:eventId"
            element={<ProtectedRoute><BookTicket /></ProtectedRoute>}
          />

          <Route path="/payment" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
          <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />

          <Route
            path="/booking-confirmation"
            element={<ProtectedRoute><BookingConfirmation /></ProtectedRoute>}
          />

          {/* Admin Dashboard */}
          <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/add-event" element={<ProtectedRoute allowedRoles={['admin']}><AddEvent /></ProtectedRoute>} />

          <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><ManageUsers /></ProtectedRoute>} />
          <Route path="/admin/manage-users" element={<ProtectedRoute allowedRoles={['admin']}><ManageUsers /></ProtectedRoute>} />

          <Route path="/admin/events" element={<ProtectedRoute allowedRoles={['admin']}><ManageEvents /></ProtectedRoute>} />
          <Route path="/admin/manage-events" element={<ProtectedRoute allowedRoles={['admin']}><ManageEvents /></ProtectedRoute>} />

          <Route path="/admin/organizers" element={<ProtectedRoute allowedRoles={['admin']}><ManageOrganizers /></ProtectedRoute>} />
          <Route path="/admin/manage-organizers" element={<ProtectedRoute allowedRoles={['admin']}><ManageOrganizers /></ProtectedRoute>} />

          <Route path="/admin/categories" element={<ProtectedRoute allowedRoles={['admin']}><ManageCategories /></ProtectedRoute>} />
          <Route path="/admin/manage-categories" element={<ProtectedRoute allowedRoles={['admin']}><ManageCategories /></ProtectedRoute>} />

          <Route path="/admin/payments" element={<ProtectedRoute allowedRoles={['admin']}><ManagePayments /></ProtectedRoute>} />
          <Route path="/admin/manage-payments" element={<ProtectedRoute allowedRoles={['admin']}><ManagePayments /></ProtectedRoute>} />

          <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><Reports /></ProtectedRoute>} />
          <Route path="/admin/reported-content" element={<ProtectedRoute allowedRoles={['admin']}><ReportedContent /></ProtectedRoute>} />

          {/* Organizer Pages */}
          <Route
            path="/organizer-register"
            element={<OrganizerRegister />}
          />

          <Route
            path="/become-organizer"
            element={<ProtectedRoute><BecomeOrganizer /></ProtectedRoute>}
          />

          <Route
            path="/organizer/dashboard"
            element={<ProtectedRoute allowedRoles={['organizer', 'admin']}><OrganizerDashboard /></ProtectedRoute>}
          />

          <Route
            path="/organizer/add-event"
            element={<ProtectedRoute allowedRoles={['organizer', 'admin']}><OrganizerAddEvent /></ProtectedRoute>}
          />

          <Route
            path="/organizer/events"
            element={<ProtectedRoute allowedRoles={['organizer', 'admin']}><ManageMyEvents /></ProtectedRoute>}
          />

          <Route
            path="/organizer/edit-event/:eventId"
            element={<ProtectedRoute allowedRoles={['organizer', 'admin']}><EditOrganizerEvent /></ProtectedRoute>}
          />

          <Route
            path="/organizer/attendees"
            element={<ProtectedRoute allowedRoles={['organizer', 'admin']}><OrganizerAttendees /></ProtectedRoute>}
          />

          <Route
            path="/organizer/bookings"
            element={<ProtectedRoute allowedRoles={['organizer', 'admin']}><OrganizerBookings /></ProtectedRoute>}
          />

          <Route
            path="/organizer/reports"
            element={<ProtectedRoute allowedRoles={['organizer', 'admin']}><OrganizerReports /></ProtectedRoute>}
          />
          <Route path="/admin-login"
          element={<AdminLogin />} />
          <Route path="/admin/qr-scanner"
          element={<ProtectedRoute allowedRoles={['admin']}><AdminQRScanner /></ProtectedRoute>} />
          <Route path="/my-wishlist"
          element={<ProtectedRoute><MyWishlist /></ProtectedRoute>} />
          <Route path="/admin/cancellations"
          element={<ProtectedRoute allowedRoles={['admin']}><ManageCancellations /></ProtectedRoute>} />

          <Route path="/account/security" element={<ProtectedRoute><AccountSecurity /></ProtectedRoute>} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/cookies" element={<CookiePolicy />} />
        </Routes>
      </main>

      {!isDashboardRoute && <Footer />}
      <CookieConsent />
    </div>
  );
};

export default App;