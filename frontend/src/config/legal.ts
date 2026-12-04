// Legal details shown on the Privacy Policy, Terms and Cookie pages.
// Set these as VITE_LEGAL_* build variables. Anything left unset shows as a
// [bracketed] placeholder, and the pages keep their "draft" warning until none remain.
const env = import.meta.env as Record<string, string | undefined>;

const pick = (key: string, placeholder: string) => env[key]?.trim() || placeholder;

export const LEGAL = {
  companyName: pick('VITE_LEGAL_COMPANY_NAME', '[Company legal name]'),
  companyAddress: pick('VITE_LEGAL_COMPANY_ADDRESS', '[registered address]'),
  privacyEmail: pick('VITE_LEGAL_PRIVACY_EMAIL', '[privacy email]'),
  supportEmail: pick('VITE_LEGAL_SUPPORT_EMAIL', '[support email]'),
  retentionPeriod: pick('VITE_LEGAL_RETENTION_PERIOD', '[retention period]'),
  responseTime: pick('VITE_LEGAL_RESPONSE_TIME', '[response period]'),
  jurisdiction: pick('VITE_LEGAL_JURISDICTION', '[jurisdiction]'),
  courtCity: pick('VITE_LEGAL_COURT_CITY', '[city]'),
  refundDetails: pick('VITE_LEGAL_REFUND_DETAILS', '[Refund policy details]'),
  lastUpdated: pick('VITE_LEGAL_LAST_UPDATED', '[Date]'),
};

export const LEGAL_DRAFT = Object.values(LEGAL).some((value) => value.startsWith('['));
