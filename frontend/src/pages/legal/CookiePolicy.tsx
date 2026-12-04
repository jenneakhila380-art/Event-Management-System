import React from 'react';
import { LegalPage, LegalSection } from './LegalPage';
import { LEGAL } from '../../config/legal';

const CookiePolicy: React.FC = () => (
  <LegalPage title="Cookie Policy" lastUpdated={LEGAL.lastUpdated}>
    <LegalSection heading="1. What we store">
      <p>Eventify stores a small amount of data in your browser. Most of it is in local storage, which works like a cookie but is not sent to the server with every request.</p>
    </LegalSection>

    <LegalSection heading="2. Essential storage (always on)">
      <ul style={{ paddingLeft: 20 }}>
        <li><code>eventify_token</code> and <code>eventify_user</code>: keep you signed in. Removed when you log out.</li>
        <li><code>eventify_cookie_consent</code>: remembers your choice on the cookie banner.</li>
        <li>Theme preference: remembers light or dark mode.</li>
      </ul>
      <p>These are needed for the site to work, so they cannot be switched off.</p>
    </LegalSection>

    <LegalSection heading="3. Analytics and marketing">
      <p>Eventify does not currently set analytics or advertising cookies. If we add any, they will be listed here and will only run after you accept them.</p>
    </LegalSection>

    <LegalSection heading="4. Managing your choice">
      <p>You can change your choice at any time by clearing the <code>eventify_cookie_consent</code> entry from your browser's storage, which brings the banner back. You can also block or delete storage through your browser settings, but parts of the site may stop working.</p>
    </LegalSection>
  </LegalPage>
);

export default CookiePolicy;
