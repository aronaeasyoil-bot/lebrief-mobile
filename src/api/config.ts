import Constants from 'expo-constants';

/**
 * Base URL of the LE BRIEF website. The mobile app only calls the public,
 * read-only tRPC procedures that the website already exposes.
 * Override with EXPO_PUBLIC_API_URL (for a Vercel preview, for example).
 */
const fromExtra = (Constants.expoConfig?.extra as { apiUrl?: string } | undefined)?.apiUrl;

export const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || fromExtra || 'https://www.lebrief.energy').replace(
  /\/+$/,
  '',
);

export const SITE_URL = 'https://www.lebrief.energy';
export const CONTACT_EMAIL = 'contact@lebrief.energy';
export const WHATSAPP_E164 = '971554420793';
export const LINKEDIN_URL = 'https://www.linkedin.com/company/magazinelebrief/';

/** The CMS stores images as site-relative paths ("/manus-storage/..."). */
export function absoluteUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('//')) return `https:${url}`;
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}
