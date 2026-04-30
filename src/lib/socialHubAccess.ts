/**
 * Normalizes an email value for safe comparison.
 * - Coerces null/undefined to empty string
 * - Trims surrounding whitespace
 * - Lowercases (emails are case-insensitive)
 * Use this EVERYWHERE an email is compared, displayed for matching, or stored
 * as an authorization key to avoid divergences between UI and route guards.
 */
export function normalizeEmail(email?: string | null): string {
  return (email ?? '').trim().toLowerCase();
}

// Whitelist is normalized at module load so any future edits cannot drift.
export const SOCIAL_HUB_ALLOWED_EMAILS = [
  'lucaslessa@klengeletrica.com.br',
  'joao@klengenharia.com.br',
].map(normalizeEmail) as readonly string[];

const ALLOWED_SET = new Set<string>(SOCIAL_HUB_ALLOWED_EMAILS);

export function canAccessSocialHub(email?: string | null): boolean {
  return ALLOWED_SET.has(normalizeEmail(email));
}