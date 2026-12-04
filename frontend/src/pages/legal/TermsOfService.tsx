import React from 'react';
import { LegalPage, LegalSection } from './LegalPage';
import { LEGAL } from '../../config/legal';

const TermsOfService: React.FC = () => (
  <LegalPage title="Terms of Service" lastUpdated={LEGAL.lastUpdated}>
    <LegalSection heading="1. Acceptance">
      <p>By creating an account, booking a ticket, or using Eventify, you agree to these Terms and to our <a href="/privacy">Privacy Policy</a>. If you do not agree, do not use the service.</p>
    </LegalSection>

    <LegalSection heading="2. Accounts">
      <p>You must provide accurate information and keep your password and any two-factor codes confidential. You are responsible for activity under your account. Notify us at {LEGAL.supportEmail} if you suspect unauthorised access.</p>
    </LegalSection>

    <LegalSection heading="3. Bookings and tickets">
      <p>A booking is confirmed when payment succeeds or, for free events, when registration is completed. Each ticket carries a QR code that is valid only for the holder and the event it was issued for. Tickets may be used once for entry unless the event says otherwise.</p>
    </LegalSection>

    <LegalSection heading="4. Payments, cancellations and refunds">
      <p>Prices are shown in the currency displayed at checkout. Cancellation and refund rules are set by the organiser and shown on the event page, subject to applicable consumer law. {LEGAL.refundDetails}.</p>
    </LegalSection>

    <LegalSection heading="5. Organisers">
      <p>Organisers are responsible for the accuracy of their listings, for holding the events they advertise, and for complying with local laws. Eventify is a marketplace and is not the organiser of third-party events unless stated.</p>
    </LegalSection>

    <LegalSection heading="6. Acceptable use">
      <p>You must not misuse the service, including by submitting false information, reselling tickets where prohibited, attempting to bypass security controls, scraping data, or posting unlawful or abusive content. We may suspend or remove accounts that breach these rules.</p>
    </LegalSection>

    <LegalSection heading="7. Intellectual property">
      <p>The Eventify name, design, and software belong to us or our licensors. Event content supplied by organisers remains theirs, and you receive a limited licence to view it on the platform.</p>
    </LegalSection>

    <LegalSection heading="8. Disclaimers and liability">
      <p>The service is provided "as is". To the fullest extent permitted by law, our liability for any claim is limited to the amount you paid for the booking concerned. Nothing in these Terms limits liability that cannot be limited by law.</p>
    </LegalSection>

    <LegalSection heading="9. Termination">
      <p>You may close your account at any time. We may suspend or terminate access for breach of these Terms.</p>
    </LegalSection>

    <LegalSection heading="10. Governing law">
      <p>These Terms are governed by the laws of {LEGAL.jurisdiction}. Courts in {LEGAL.courtCity} have exclusive jurisdiction, subject to any mandatory consumer rights where you live.</p>
    </LegalSection>
  </LegalPage>
);

export default TermsOfService;
