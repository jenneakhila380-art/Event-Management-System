// Development-only fallback so local setups without JWT_SECRET keep working.
// It is public in this repository, so production must set JWT_SECRET.
const DEV_FALLBACK_SECRET = 'super_secret_eventify_jwt_key_2026';

let warnedAboutFallback = false;

export function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET;
  if (configured && configured.length >= 16) return configured;

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set to at least 16 characters when NODE_ENV=production.');
  }

  if (!warnedAboutFallback) {
    console.warn('JWT_SECRET is not set (or is shorter than 16 characters); using the insecure development key.');
    warnedAboutFallback = true;
  }
  return DEV_FALLBACK_SECRET;
}
