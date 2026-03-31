

## Remover efeito hover do FinancialGateway

O card "Financeiro da obra" tem vários efeitos de hover que causam bugs visuais: `translate-y`, `shadow`, `opacity` transition no link, e `translate-x` na seta.

### Mudanças em `src/components/financial/FinancialGateway.tsx`

1. **Remover do container** (linha 52-53):
   - `hover:shadow-[0_8px_30px_-12px_hsl(var(--primary)/0.12)]`
   - `group-hover:translate-y-[-1px]`

2. **Remover do link "Abrir painel financeiro"** (linha 78):
   - `opacity-60 group-hover:opacity-100 transition-opacity` — manter opacidade fixa

3. **Remover da seta** (linha 80):
   - `transition-transform group-hover:translate-x-0.5`

O card continuará clicável como link, mas sem animações de hover.

