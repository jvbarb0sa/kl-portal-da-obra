import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { canAccessSocialHub } from '@/lib/socialHubAccess';

const projectRoot = path.resolve(process.cwd());
const readSrc = (rel: string) => fs.readFileSync(path.join(projectRoot, rel), 'utf-8');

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

describe('Social HUB menu visibility (InternalLayout)', () => {
  const layoutSource = readSrc('src/layouts/InternalLayout.tsx');

  it('declares Social HUB inside the gestao menu items', () => {
    // Item is statically declared so it is rendered for every internal user
    expect(layoutSource).toMatch(/gestaoItems\s*=\s*\[[\s\S]*?title:\s*'Social HUB'[\s\S]*?\]/);
  });

  it('does not filter the gestao menu by canAccessSocialHub', () => {
    // A previous version filtered the array — guard against regressing to that behavior
    const filterRegex = /gestaoItems[\s\S]{0,200}\.filter\([^)]*canAccessSocialHub/;
    expect(filterRegex.test(layoutSource)).toBe(false);
  });

  it('shows a restricted indicator (Lock icon) for unauthorized users in the sidebar', () => {
    expect(layoutSource).toMatch(/socialHubRestricted/);
    expect(layoutSource).toMatch(/!canAccessSocialHub\(user\?\.email\)/);
  });
});

describe('Social HUB route gating (InternalSocialHub)', () => {
  const pageSource = readSrc('src/pages/internal/InternalSocialHub.tsx');

  it('imports and uses canAccessSocialHub to gate the page', () => {
    expect(pageSource).toMatch(
      /import\s*\{\s*canAccessSocialHub\s*\}\s*from\s*'@\/lib\/socialHubAccess'/,
    );
    expect(pageSource).toMatch(/canAccessSocialHub\(user\?\.email\)/);
  });

  it('renders the RestrictedSocialHub view when access is denied', () => {
    expect(pageSource).toMatch(/if\s*\(!hasAccess\)\s*return\s*<RestrictedSocialHub\s*\/>/);
  });
});