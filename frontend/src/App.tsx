import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import  Navbar  from './components/Navbar';
import { Footer } from './components/Footer';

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
            element={<BookTicket />}
          />

          <Route path="/payment" element={<Payment />} />
          <Route path="/my-bookings" element={<MyBookings />} />

          <Route
            path="/booking-confirmation"
            element={<BookingConfirmation />}
          />

          {/* Admin Dashboard */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/add-event" element={<AddEvent />} />

          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/manage-users" element={<ManageUsers />} />

          <Route path="/admin/events" element={<ManageEvents />} />
          <Route path="/admin/manage-events" element={<ManageEvents />} />

          <Route path="/admin/organizers" element={<ManageOrganizers />} />
          <Route path="/admin/manage-organizers" element={<ManageOrganizers />} />

          <Route path="/admin/categories" element={<ManageCategories />} />
          <Route path="/admin/manage-categories" element={<ManageCategories />} />

          <Route path="/admin/payments" element={<ManagePayments />} />
          <Route path="/admin/manage-payments" element={<ManagePayments />} />

          <Route path="/admin/reports" element={<Reports />} />
          <Route path="/admin/reported-content" element={<ReportedContent />} />

          {/* Organizer Pages */}
          <Route
            path="/organizer-register"
            element={<OrganizerRegister />}
          />

          <Route
            path="/become-organizer"
            element={<BecomeOrganizer />}
          />

          <Route
            path="/organizer/dashboard"
            element={<OrganizerDashboard />}
          />

          <Route
            path="/organizer/add-event"
            element={<OrganizerAddEvent />}
          />

          <Route
            path="/organizer/events"
            element={<ManageMyEvents />}
          />

          <Route
            path="/organizer/edit-event/:eventId"
            element={<EditOrganizerEvent />}
          />

          <Route
            path="/organizer/attendees"
            element={<OrganizerAttendees />}
          />

          <Route
            path="/organizer/bookings"
            element={<OrganizerBookings />}
          />

          <Route
            path="/organizer/reports"
            element={<OrganizerReports />}
          />
          <Route path="/admin-login"
          element={<AdminLogin />} />
          <Route path="/admin/qr-scanner"
          element={<AdminQRScanner />} />
          <Route path="/my-wishlist"
          element={<MyWishlist />} />
          <Route path="/admin/cancellations"
          element={<ManageCancellations />} />
          <Route path="/admin/reports"
          element={<Reports />} />

          <Route path="/account/security" element={<AccountSecurity />} />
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