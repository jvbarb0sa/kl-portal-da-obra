import { describe, it, expect } from 'vitest';
import { canAccessSocialHub, normalizeEmail, SOCIAL_HUB_ALLOWED_EMAILS } from '@/lib/socialHubAccess';
import layoutSource from '../layouts/InternalLayout.tsx?raw';
import pageSource from '../pages/internal/InternalSocialHub.tsx?raw';

describe('canAccessSocialHub - whitelist', () => {
  it('allows the two authorized emails', () => {
    expect(canAccessSocialHub('joao@klengenharia.com.br')).toBe(true);
    expect(canAccessSocialHub('lucaslessa@klengeletrica.com.br')).toBe(true);
  });

  it('normalizes case and surrounding whitespace', () => {
    expect(canAccessSocialHub('  JOAO@klengenharia.com.br  ')).toBe(true);
    expect(canAccessSocialHub('LucasLessa@KlEngEletrica.com.br')).toBe(true);
  });

  it('blocks unauthorized emails', () => {
    expect(canAccessSocialHub('intruso@klengenharia.com.br')).toBe(false);
    expect(canAccessSocialHub('admin@example.com')).toBe(false);
    expect(canAccessSocialHub('joao@otherdomain.com')).toBe(false);
  });

  it('blocks empty / null / undefined', () => {
    expect(canAccessSocialHub('')).toBe(false);
    expect(canAccessSocialHub(null)).toBe(false);
    expect(canAccessSocialHub(undefined)).toBe(false);
  });

  it('does not allow lookalikes via substring or extra chars', () => {
    expect(canAccessSocialHub('joao@klengenharia.com.br.evil.com')).toBe(false);
    expect(canAccessSocialHub('xjoao@klengenharia.com.br')).toBe(false);
  });
});

describe('normalizeEmail', () => {
  it('lowercases and trims', () => {
    expect(normalizeEmail('  Foo@Bar.COM  ')).toBe('foo@bar.com');
  });

  it('handles null and undefined safely', () => {
    expect(normalizeEmail(null)).toBe('');
    expect(normalizeEmail(undefined)).toBe('');
    expect(normalizeEmail('')).toBe('');
  });

  it('whitelist itself is stored normalized', () => {
    for (const email of SOCIAL_HUB_ALLOWED_EMAILS) {
      expect(email).toBe(normalizeEmail(email));
    }
  });
});

describe('Social HUB menu visibility (InternalLayout)', () => {
  it('declares Social Hub inside the communication menu items', () => {
    // Item is statically declared so it is rendered for every internal user
    expect(layoutSource).toMatch(/comunicacaoItems\s*=\s*\[[\s\S]*?title:\s*'Social Hub'[\s\S]*?\]/);
  });

  it('does not filter the communication menu by canAccessSocialHub', () => {
    // A previous version filtered the array — guard against regressing to that behavior
    const filterRegex = /comunicacaoItems[\s\S]{0,200}\.filter\([^)]*canAccessSocialHub/;
    expect(filterRegex.test(layoutSource)).toBe(false);
  });

  it('shows a restricted indicator (Lock icon) for unauthorized users in the sidebar', () => {
    expect(layoutSource).toMatch(/socialHubRestricted/);
    expect(layoutSource).toMatch(/normalizeEmail\(user\?\.email\)/);
    expect(layoutSource).toMatch(/!canAccessSocialHub\(normalizedEmail\)/);
  });
});

describe('Social HUB route gating (InternalSocialHub)', () => {
  it('imports and uses canAccessSocialHub to gate the page', () => {
    expect(pageSource).toMatch(
      /import\s*\{[^}]*\bcanAccessSocialHub\b[^}]*\}\s*from\s*'@\/lib\/socialHubAccess'/,
    );
    expect(pageSource).toMatch(/canAccessSocialHub\(normalizeEmail\(user\?\.email\)\)/);
  });

  it('renders the RestrictedSocialHub view when access is denied', () => {
    expect(pageSource).toMatch(/if\s*\(!hasAccess\)\s*return\s*<RestrictedSocialHub\b/);
  });
});
