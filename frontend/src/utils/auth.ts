import { API_BASE_URL } from '../config/env';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export const isTokenExpired = (token: string): boolean => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (typeof payload.exp !== 'number') return false;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
};

export const getAuthUser = (): AuthUser | null => {
  const userStr = localStorage.getItem('eventify_user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

export const getAuthToken = (): string | null => {
  return localStorage.getItem('eventify_token');
};

export const isAuthenticatedUser = (): boolean => {
  const user = getAuthUser();
  const token = getAuthToken();
  if (!user || !token) return false;
  if (
    token === 'guest-mock-token' ||
    token === 'google-mock-token' ||
    token === 'demo-offline-token' ||
    user.email === 'guest@eventify.com'
  ) {
    return false;
  }
  if (isTokenExpired(token)) {
    clearAuthSession();
    return false;
  }
  return true;
};

export const setAuthSession = (token: string, user: AuthUser) => {
  localStorage.setItem('eventify_token', token);
  localStorage.setItem('eventify_user', JSON.stringify(user));
  window.dispatchEvent(new Event('authChange'));
};

export const loginAsGuest = () => {
  const guestUser: AuthUser = {
    id: 9999,
    name: 'Guest User',
    email: 'guest@eventify.com',
    role: 'attendee'
  };
  setAuthSession('guest-mock-token', guestUser);
};

export const clearAuthSession = () => {
  localStorage.removeItem('eventify_token');
  localStorage.removeItem('eventify_user');
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.dispatchEvent(new Event('authChange'));
};

export const logoutSession = async () => {
  const token = getAuthToken();
  if (token && !token.endsWith('-mock-token') && token !== 'demo-offline-token') {
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // Ignore network errors on logout; clear local session regardless
    }
  }
  clearAuthSession();
};
