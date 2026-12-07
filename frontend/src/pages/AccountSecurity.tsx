import React, { useEffect, useState, useCallback } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { clearAuthSession, getAuthToken, isAuthenticatedUser } from '../utils/auth';
import { API_BASE_URL } from '../config/env';

const API = `${API_BASE_URL}/api/auth`;

interface ActiveSession {
  id: string;
  user_agent: string;
  ip_address: string | null;
  created_at: string;
  last_active_at: string;
  expires_at: string;
  isCurrent: boolean;
}

const formatDevice = (ua: string) => {
  if (!ua) return 'Unknown device';
  const browser = ua.includes('Edg')
    ? 'Edge'
    : ua.includes('Chrome')
      ? 'Chrome'
      : ua.includes('Firefox')
        ? 'Firefox'
        : ua.includes('Safari')
          ? 'Safari'
          : 'Browser';
  const os = ua.includes('Mac')
    ? 'macOS'
    : ua.includes('Windows')
      ? 'Windows'
      : ua.includes('Android')
        ? 'Android'
        : ua.includes('iPhone') || ua.includes('iPad')
          ? 'iOS'
          : ua.includes('Linux')
            ? 'Linux'
            : 'Device';
  return `${browser} on ${os}`;
};

const AccountSecurity: React.FC = () => {
  const navigate = useNavigate();
  const token = getAuthToken();
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [setup, setSetup] = useState<{ secret: string; otpauthUri: string } | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [sessions, setSessions] = useState<ActiveSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);

  const authed = isAuthenticatedUser() && !!token;

  const loadSessions = useCallback(async () => {
    if (!authed) return;
    setSessionsLoading(true);
    try {
      const res = await fetch(`${API}/sessions`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions || []);
      }
    } catch {
      // Ignore transient errors
    } finally {
      setSessionsLoading(false);
    }
  }, [authed, token]);

  useEffect(() => {
    if (!authed) return;
    fetch(`${API}/2fa/status`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => setEnabled(!!d.enabled))
      .catch(() => setErrorMsg('Could not load your security settings. Is the backend running?'));
    loadSessions();
  }, [authed, token, loadSessions]);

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

  const revokeSession = async (sessionId: string) => {
    setBusy(true);
    setErrorMsg('');
    setMessage('');
    try {
      const res = await fetch(`${API}/sessions/${sessionId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to revoke session.');
      if (data.revokedCurrent) {
        clearAuthSession();
        navigate('/login', { replace: true, state: { message: 'Current session signed out.' } });
        return;
      }
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      setMessage('Session signed out.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to revoke session.');
    } finally {
      setBusy(false);
    }
  };

  const signOutOtherDevices = async () => {
    const data = await call('logout-all', { includeCurrent: false });
    if (data) {
      setMessage(data.message);
      loadSessions();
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

      <section style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 2 }}>Active sessions</h2>
            <p style={{ fontSize: 13, opacity: 0.75, margin: 0 }}>
              Manage devices currently signed in to your account.
            </p>
          </div>
          {sessions.length > 1 && (
            <button type="button" onClick={signOutOtherDevices} disabled={busy}>
              Sign out other devices
            </button>
          )}
        </div>

        {sessionsLoading ? (
          <p style={{ fontSize: 14, opacity: 0.75 }}>Loading active sessions...</p>
        ) : sessions.length === 0 ? (
          <p style={{ fontSize: 14, opacity: 0.75 }}>No active tracked sessions found. Sign in again to create a tracked session.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {sessions.map((s) => (
              <div
                key={s.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 10,
                  border: '1px solid rgba(128,128,128,0.25)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>{formatDevice(s.user_agent)}</span>
                    {s.isCurrent && (
                      <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 999, background: 'rgba(34,197,94,0.15)', color: '#16a34a' }}>
                        Current
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.75, marginTop: 2 }}>
                    Last active: {new Date(s.last_active_at).toLocaleString()}
                    {s.ip_address ? ` · IP: ${s.ip_address}` : ''}
                  </div>
                </div>
                <button type="button" onClick={() => revokeSession(s.id)} disabled={busy}>
                  {s.isCurrent ? 'Sign out' : 'Revoke'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <p style={{ fontSize: 14, opacity: 0.75 }}>
        Read how we handle your data in the <Link to="/privacy">Privacy Policy</Link>.
      </p>
    </div>
  );
};

export default AccountSecurity;
