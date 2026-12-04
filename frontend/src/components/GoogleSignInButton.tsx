import React, { useEffect, useRef, useState } from 'react';
import { setAuthSession } from '../utils/auth';
import { API_BASE_URL } from '../config/env';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              width?: number;
              text?: 'signin_with' | 'signup_with' | 'continue_with';
              shape?: 'rectangular' | 'pill';
            }
          ) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  onSuccess: () => void;
  onError: (msg: string) => void;
  onTwoFactor?: (challengeToken: string) => void;
}

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  onSuccess,
  onError,
  onTwoFactor,
}) => {
  const buttonContainerRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !buttonContainerRef.current) return;

    const handleCredentialResponse = async (response: { credential?: string }) => {
      if (!response.credential) {
        onError('Google sign-in was cancelled or did not return a token.');
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/google`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential: response.credential }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Google authentication failed.');
        }

        if (data.requires2fa && data.challengeToken) {
          onTwoFactor?.(data.challengeToken);
          return;
        }

        setAuthSession(data.token, data.user);
        onSuccess();
      } catch (err) {
        onError(
          err instanceof Error ? err.message : 'Unable to sign in with Google.'
        );
      } finally {
        setLoading(false);
      }
    };

    const initializeGoogle = () => {
      if (!window.google?.accounts?.id || !buttonContainerRef.current) return;
      buttonContainerRef.current.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse,
      });
      window.google.accounts.id.renderButton(buttonContainerRef.current, {
        theme: 'outline',
        size: 'large',
        width: 376,
        text: 'continue_with',
        shape: 'rectangular',
      });
    };

    if (window.google?.accounts?.id) {
      initializeGoogle();
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existingScript) {
      existingScript.addEventListener('load', initializeGoogle);
      return () => existingScript.removeEventListener('load', initializeGoogle);
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogle;
    document.body.appendChild(script);
  }, [onSuccess, onError]);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <button
        type="button"
        className="google-login-btn"
        style={{ marginBottom: '10px' }}
        onClick={() =>
          onError(
            'Google Sign-In is not configured yet. Add VITE_GOOGLE_CLIENT_ID in frontend/.env to sign in with a real Google account.'
          )
        }
      >
        <span className="google-icon">G</span>
        Continue with Google
      </button>
    );
  }

  return (
    <div style={{ marginBottom: '10px', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div ref={buttonContainerRef} style={{ width: '100%', display: 'flex', justifyContent: 'center' }} />
      {loading && (
        <p style={{ fontSize: '12px', color: '#a78bfa', marginTop: '6px' }}>
          Verifying Google account...
        </p>
      )}
    </div>
  );
};
