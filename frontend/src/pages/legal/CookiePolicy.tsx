import React from 'react';
import { LegalPage, LegalSection } from './LegalPage';

const CookiePolicy: React.FC = () => (
  <LegalPage title="Cookie Policy">
    <LegalSection heading="1. What we store">
      <p>Eventify stores a small amount of data in your browser's local storage. It is not sent to the server with every request.</p>
    </LegalSection>

    <LegalSection heading="2. Essential storage">
      <ul style={{ paddingLeft: 20 }}>
        <li><code>eventify_token</code> and <code>eventify_user</code>: keep you signed in. Removed when you log out.</li>
        <li><code>eventify_cookie_consent</code>: remembers your choice on the cookie banner.</li>
        <li>Theme preference: remembers light or dark mode.</li>
      </ul>
    </LegalSection>

    <LegalSection heading="3. Analytics and advertising">
      <p>Eventify does not set analytics or advertising cookies.</p>
    </LegalSection>

    <LegalSection heading="4. Changing your choice">
      <p>To show the cookie banner again, remove the <code>eventify_cookie_consent</code> entry from your browser's local storage.</p>
    </LegalSection>
  </LegalPage>
);

export default CookiePolicy;
