import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import { Navbar } from './components/Navbar';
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
import AdminDashboard from './pages/AdminDashboard';
import AddEvent from './pages/AddEvent';

import ManageEvents from './pages/ManageEvents';
import ManageUsers from './pages/ManageUsers';
import ManagePayments from './pages/ManagePayments';
import ManageCategories from './pages/ManageCategories';
import ManageOrganizers from './pages/ManageOrganizers';
import ReportedContent from './pages/ReportedContent';

export const App: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="app-container">
      {!isAdminRoute && <Navbar />}

      <main>
        <Routes>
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

          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/add-event" element={<AddEvent />} />
          <Route path="/admin/events" element={<ManageEvents />} />
          <Route path="/admin/manage-events" element={<ManageEvents />} />
          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/manage-users" element={<ManageUsers />} />
          <Route path="/admin/payments" element={<ManagePayments />} />
          <Route path="/admin/manage-payments" element={<ManagePayments />} />
          <Route path="/admin/categories" element={<ManageCategories />} />
          <Route path="/admin/manage-categories" element={<ManageCategories />} />
          <Route path="/admin/organizers" element={<ManageOrganizers />} />
          <Route path="/admin/manage-organizers" element={<ManageOrganizers />} />
          <Route path="/admin/reports" element={<ReportedContent />} />
          <Route path="/admin/reported-content" element={<ReportedContent />} />
        </Routes>
      </main>

      {!isAdminRoute && <Footer />}
    </div>
  );
};

export default App;