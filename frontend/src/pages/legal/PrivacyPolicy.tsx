import React from 'react';
import { LegalPage, LegalSection } from './LegalPage';
import { LEGAL } from '../../config/legal';

const PrivacyPolicy: React.FC = () => (
  <LegalPage title="Privacy Policy" lastUpdated={LEGAL.lastUpdated}>
    <LegalSection heading="1. Who we are">
      <p>Eventify ("we", "us") is an event discovery and ticket booking platform operated by {LEGAL.companyName}, {LEGAL.companyAddress}. Contact our privacy team at {LEGAL.privacyEmail}.</p>
    </LegalSection>

    <LegalSection heading="2. Information we collect">
      <ul style={{ paddingLeft: 20 }}>
        <li><strong>Account details:</strong> name, email address, and a password (stored only as a salted hash).</li>
        <li><strong>Google sign-in:</strong> if you use Google, we receive your verified email address and name from Google.</li>
        <li><strong>Two-factor authentication:</strong> if you turn it on, we store a secret key for your authenticator app.</li>
        <li><strong>Booking details:</strong> attendee names, email, phone number, ticket quantities, and event selections.</li>
        <li><strong>Payment details:</strong> card and UPI payments are processed by our payment provider. We do not store full card numbers.</li>
        <li><strong>Usage and device data:</strong> basic logs needed to operate, secure, and troubleshoot the service.</li>
      </ul>
    </LegalSection>

    <LegalSection heading="3. How we use your information">
      <p>We use your information to create and manage your account, process bookings and payments, send ticket and event notifications, check you in at events, protect accounts against unauthorised access, and meet legal obligations.</p>
    </LegalSection>

    <LegalSection heading="4. Sharing">
      <p>We share information only with event organisers for the events you book (name, email, phone, booking details), with service providers that help us run the platform (hosting, email, payments), and when the law requires it. We do not sell your personal information.</p>
    </LegalSection>

    <LegalSection heading="5. Cookies and local storage">
      <p>We use browser storage for sign-in sessions, your theme preference, and to remember your cookie choice. See our <a href="/cookies">Cookie Policy</a>.</p>
    </LegalSection>

    <LegalSection heading="6. Retention">
      <p>We keep account and booking records for as long as your account is active and for {LEGAL.retentionPeriod} afterwards where required for accounting or dispute resolution.</p>
    </LegalSection>

    <LegalSection heading="7. Your rights">
      <p>Depending on where you live, you may request access to, correction of, or deletion of your personal information, or object to certain processing. Email {LEGAL.privacyEmail} to make a request. We will respond within {LEGAL.responseTime}.</p>
    </LegalSection>

    <LegalSection heading="8. Security">
      <p>Passwords are hashed, traffic should be served over HTTPS, and two-factor authentication is available for every account. No system is perfectly secure, so please keep your credentials private.</p>
    </LegalSection>

    <LegalSection heading="9. Changes">
      <p>We will post changes to this page and update the date above. For material changes we will notify you by email or in the app.</p>
    </LegalSection>
  </LegalPage>
);

export default PrivacyPolicy;
