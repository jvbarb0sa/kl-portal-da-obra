export const SOCIAL_HUB_ALLOWED_EMAILS = [
  'lucaslessa@klengeletrica.com.br',
  'joao@klengenharia.com.br',
] as const;

const ALLOWED_SET = new Set<string>(SOCIAL_HUB_ALLOWED_EMAILS);

export function canAccessSocialHub(email?: string | null) {
  return ALLOWED_SET.has((email ?? '').trim().toLowerCase());
}