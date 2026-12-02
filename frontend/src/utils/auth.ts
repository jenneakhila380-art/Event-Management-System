export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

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

export const loginWithGoogle = () => {
  const googleUser: AuthUser = {
    id: 8888,
    name: 'Google User',
    email: 'user.google@gmail.com',
    role: 'attendee'
  };
  setAuthSession('google-mock-token', googleUser);
};

export const clearAuthSession = () => {
  localStorage.removeItem('eventify_token');
  localStorage.removeItem('eventify_user');
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.dispatchEvent(new Event('authChange'));
};
