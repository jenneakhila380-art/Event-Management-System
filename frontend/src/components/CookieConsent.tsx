import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export const COOKIE_CONSENT_KEY = 'eventify_cookie_consent';

type Choice = 'all' | 'essential';

const readChoice = (): Choice | null => {
  try {
    const raw = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.choice === 'all' || parsed?.choice === 'essential' ? parsed.choice : null;
  } catch {
    return null;
  }
};

export const CookieConsent: React.FC = () => {
  const [choice, setChoice] = useState<Choice | null>(readChoice);

  const save = (next: Choice) => {
    try {
      localStorage.setItem(
        COOKIE_CONSENT_KEY,
        JSON.stringify({ choice: next, savedAt: new Date().toISOString() })
      );
    } catch {
      // Storage unavailable (private mode or blocked): the banner will show again next visit.
    }
    setChoice(next);
  };

  if (choice) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      style={{
        position: 'fixed',
        left: 16,
        right: 16,
        bottom: 16,
        maxWidth: 640,
        margin: '0 auto',
        zIndex: 1000,
        background: '#1c1f2d',
        color: '#f1f5f9',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: 14,
        padding: '16px 18px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
        fontSize: 14,
      }}
    >
      <p style={{ marginBottom: 12, lineHeight: 1.5 }}>
        We use essential storage to keep you signed in and remember your preferences. Read our{' '}
        <Link to="/cookies" style={{ color: '#d0bcff', textDecoration: 'underline' }}>Cookie Policy</Link>.
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <button
          type="button"
          onClick={() => save('essential')}
          style={{ padding: '8px 14px', borderRadius: 8, background: 'transparent', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.25)', cursor: 'pointer' }}
        >
          Essential only
        </button>
        <button
          type="button"
          onClick={() => save('all')}
          style={{ padding: '8px 14px', borderRadius: 8, background: '#8b5cf6', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600 }}
        >
          Accept all
        </button>
      </div>
    </div>
  );
};

export default CookieConsent;
