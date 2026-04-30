const SOCIAL_HUB_ALLOWED_EMAILS = new Set([
  'lucaslessa@klengeletrica.com.br',
  'joao@klengenharia.com.br',
]);

export function canAccessSocialHub(email?: string | null) {
  return SOCIAL_HUB_ALLOWED_EMAILS.has((email ?? '').trim().toLowerCase());
}