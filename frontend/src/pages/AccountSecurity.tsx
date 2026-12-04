import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { getAuthToken, isAuthenticatedUser } from '../utils/auth';
import { API_BASE_URL } from '../config/env';

const API = `${API_BASE_URL}/api/auth`;

const AccountSecurity: React.FC = () => {
  const token = getAuthToken();
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [setup, setSetup] = useState<{ secret: string; otpauthUri: string } | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const authed = isAuthenticatedUser() && !!token;

  useEffect(() => {
    if (!authed) return;
    fetch(`${API}/2fa/status`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => setEnabled(!!d.enabled))
      .catch(() => setErrorMsg('Could not load your security settings. Is the backend running?'));
  }, [authed, token]);

  if (!authed) {
    return <Navigate to="/login" state={{ from: '/account/security', message: 'Please sign in to manage security settings.' }} replace />;
  }

  const call = async (path: string, body: object) => {
    setBusy(true);
    setErrorMsg('');
    setMessage('');
    try {
      const res = await fetch(`${API}/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed.');
      return data;
    } catch (err: any) {
      setErrorMsg(err.message || 'Request failed.');
      return null;
    } finally {
      setBusy(false);
    }
  };

  const startSetup = async () => {
    const data = await call('2fa/setup', {});
    if (data) {
      setSetup({ secret: data.secret, otpauthUri: data.otpauthUri });
      setCode('');
    }
  };

  const enable = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = await call('2fa/enable', { code });
    if (data) {
      setEnabled(true);
      setSetup(null);
      setCode('');
      setMessage(data.message);
    }
  };

  const disable = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = await call('2fa/disable', { password, code });
    if (data) {
      setEnabled(false);
      setPassword('');
      setCode('');
      setMessage(data.message);
    }
  };

  const card: React.CSSProperties = {
    background: 'var(--card-bg, #fff)',
    border: '1px solid rgba(128,128,128,0.25)',
    borderRadius: '14px',
    padding: '24px',
    marginBottom: '20px',
  };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '40px 16px' }}>
      <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>Account security</h1>
      <p style={{ opacity: 0.75, marginBottom: 24 }}>
        Add a second step to sign-in with an authenticator app such as Google Authenticator, Microsoft Authenticator, or 1Password.
      </p>

      {message && <div style={{ ...card, borderColor: 'rgba(34,197,94,0.5)', color: '#16a34a' }}>{message}</div>}
      {errorMsg && <div style={{ ...card, borderColor: 'rgba(239,68,68,0.5)', color: '#dc2626' }}>{errorMsg}</div>}

      <section style={card}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
          Two-factor authentication: {enabled === null ? 'Loading...' : enabled ? 'On' : 'Off'}
        </h2>

        {enabled === false && !setup && (
          <button type="button" onClick={startSetup} disabled={busy}>
            {busy ? 'Please wait...' : 'Set up 2FA'}
          </button>
        )}

        {enabled === false && setup && (
          <form onSubmit={enable}>
            <p style={{ marginBottom: 12 }}>
              1. Scan this QR code with your authenticator app, or enter the key manually.
            </p>
            <div style={{ background: '#fff', padding: 12, borderRadius: 10, width: 'fit-content', marginBottom: 12 }}>
              <QRCodeSVG value={setup.otpauthUri} size={180} />
            </div>
            <p style={{ fontFamily: 'monospace', wordBreak: 'break-all', marginBottom: 16 }}>
              Key: {setup.secret}
            </p>
            <p style={{ marginBottom: 8 }}>2. Enter the 6-digit code the app shows.</p>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              style={{ marginBottom: 12 }}
              required
            />
            <button type="submit" disabled={busy || code.length !== 6}>
              {busy ? 'Checking...' : 'Turn on 2FA'}
            </button>
          </form>
        )}

        {enabled === true && (
          <form onSubmit={disable}>
            <p style={{ marginBottom: 12 }}>
              Your account requires a code from your authenticator app at sign-in. To turn this off, confirm your password and a current code.
            </p>
            <input
              type="password"
              placeholder="Current password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ marginBottom: 10 }}
              required
            />
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="Authenticator code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              style={{ marginBottom: 12 }}
              required
            />
            <button type="submit" disabled={busy || code.length !== 6 || !password}>
              {busy ? 'Please wait...' : 'Turn off 2FA'}
            </button>
          </form>
        )}
      </section>

      <p style={{ fontSize: 14, opacity: 0.75 }}>
        Read how we handle your data in the <Link to="/privacy">Privacy Policy</Link>.
      </p>
    </div>
  );
};

export default AccountSecurity;
