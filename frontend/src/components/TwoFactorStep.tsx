import React, { useState } from 'react';
import { API_BASE_URL } from '../config/env';

interface TwoFactorStepProps {
  challengeToken: string;
  onVerified: (data: { token: string; user: any }) => void;
  onCancel: () => void;
}

export const TwoFactorStep: React.FC<TwoFactorStepProps> = ({ challengeToken, onVerified, onCancel }) => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/2fa/verify-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeToken, code: code.trim() }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Verification failed.');
      }

      onVerified(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2 style={{ fontSize: '20px', marginBottom: '6px' }}>Two-factor verification</h2>
      <p style={{ fontSize: '14px', marginBottom: '16px' }}>
        Enter the 6-digit code from your authenticator app.
      </p>

      {errorMsg && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.4)',
          color: '#f87171',
          padding: '10px 14px',
          borderRadius: '8px',
          fontSize: '14px',
          marginBottom: '16px'
        }}>
          {errorMsg}
        </div>
      )}

      <label>Authentication code</label>
      <input
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        placeholder="123456"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
        required
        autoFocus
      />

      <button type="submit" disabled={loading || code.length !== 6}>
        {loading ? 'Verifying...' : 'Verify'}
      </button>

      <button type="button" className="google-login-btn" onClick={onCancel}>
        Back to sign in
      </button>
    </form>
  );
};

export default TwoFactorStep;
