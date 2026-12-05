// Backend base URL. Set VITE_API_URL at build time for deployments,
// e.g. VITE_API_URL=https://api.example.com (no trailing slash needed).
const raw = (import.meta.env.VITE_API_URL as string | undefined) || 'https://eventify-backend-api.onrender.com';

export const API_BASE_URL = raw.replace(/\/+$/, '');
