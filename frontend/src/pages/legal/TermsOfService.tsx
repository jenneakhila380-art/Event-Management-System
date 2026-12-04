import React from 'react';
import { LegalPage, LegalSection } from './LegalPage';

const TermsOfService: React.FC = () => (
  <LegalPage title="Terms of Service">
    <LegalSection heading="1. Acceptance">
      <p>By creating an account or using Eventify, you agree to these Terms and to the <a href="/privacy">Privacy Policy</a>.</p>
    </LegalSection>

    <LegalSection heading="2. Accounts">
      <p>Keep your password and two-factor codes private. You are responsible for activity on your account.</p>
    </LegalSection>

    <LegalSection heading="3. Bookings and tickets">
      <p>A booking is confirmed once registration or payment completes. Each ticket's QR code is for the person who booked it and for the event it was issued for.</p>
    </LegalSection>

    <LegalSection heading="4. Organisers and events">
      <p>Event details are provided by organisers. Eventify is a demonstration platform and does not guarantee that listed events take place.</p>
    </LegalSection>

    <LegalSection heading="5. Acceptable use">
      <p>Do not misuse the service, submit false information, or try to bypass its security. Accounts that break these rules may be removed.</p>
    </LegalSection>

    <LegalSection heading="6. Disclaimer">
      <p>The service is provided "as is", for demonstration purposes, without warranties of any kind.</p>
    </LegalSection>
  </LegalPage>
);

export default TermsOfService;
