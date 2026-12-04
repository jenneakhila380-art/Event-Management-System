import React from 'react';
import { LegalPage, LegalSection } from './LegalPage';

const PrivacyPolicy: React.FC = () => (
  <LegalPage title="Privacy Policy">
    <LegalSection heading="1. About Eventify">
      <p>Eventify is a demonstration event discovery and ticket booking project. Please do not enter real personal information or real payment details.</p>
    </LegalSection>

    <LegalSection heading="2. Information we collect">
      <ul style={{ paddingLeft: 20 }}>
        <li><strong>Account details:</strong> name, email address, and a password (stored only as a salted hash).</li>
        <li><strong>Google sign-in:</strong> if you use Google, we receive your verified email address and name from Google.</li>
        <li><strong>Two-factor authentication:</strong> if you turn it on, we store a secret key for your authenticator app.</li>
        <li><strong>Booking details:</strong> attendee names, email, phone number, ticket quantities, and event selections.</li>
      </ul>
    </LegalSection>

    <LegalSection heading="3. How we use your information">
      <p>We use this information to create your account, show your bookings, send ticket and event notifications, check attendees in at events, and protect accounts from unauthorised access.</p>
    </LegalSection>

    <LegalSection heading="4. Sharing">
      <p>We do not sell personal information. Booking details are shown to the organiser of the event you booked.</p>
    </LegalSection>

    <LegalSection heading="5. Cookies and local storage">
      <p>We use browser storage to keep you signed in, remember your theme, and remember your cookie choice. See our <a href="/cookies">Cookie Policy</a>.</p>
    </LegalSection>

    <LegalSection heading="6. Retention and deletion">
      <p>Demo data may be reset or deleted at any time.</p>
    </LegalSection>

    <LegalSection heading="7. Security">
      <p>Passwords are stored as hashes, and two-factor authentication is available for every account.</p>
    </LegalSection>
  </LegalPage>
);

export default PrivacyPolicy;
