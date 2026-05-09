import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Anti-regression guard for the Client Portal shell.
 * Locked baseline: see mem/design/client-portal-baseline.md
 *
 * If this test fails, the old shell (PRINCIPAL/OPERACIONAL sections,
 * "Visão Geral", "Minhas Obras", "Equipe Técnica", "Cronograma" labels)
 * is being reintroduced into ClientLayout. Do NOT relax this test —
 * fix the layout instead.
 */
const FORBIDDEN_IN_SHELL = [
  'PRINCIPAL',
  'OPERACIONAL',
  'Visão Geral',
  'Minhas Obras',
  'Equipe Técnica',
  'Cronograma',
  'Portal do cliente',
];

const REQUIRED_SECTIONS = ['Geral', 'Acompanhar', 'Decidir', 'Falar com a KL'];
const REQUIRED_ITEMS = ['Resumo', 'Obras', 'Atualizações', 'Documentos', 'Aprovações', 'Chamadas', 'Equipe'];

describe('Client Portal shell — locked baseline', () => {
  const layoutPath = resolve(__dirname, '../layouts/ClientLayout.tsx');
  const source = readFileSync(layoutPath, 'utf-8');

  it.each(FORBIDDEN_IN_SHELL)('must not contain forbidden legacy term: %s', (term) => {
    expect(source).not.toContain(term);
  });

  it.each(REQUIRED_SECTIONS)('must contain required section label: %s', (label) => {
    expect(source).toContain(label);
  });

  it.each(REQUIRED_ITEMS)('must contain required nav item: %s', (label) => {
    expect(source).toContain(label);
  });
});