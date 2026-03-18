

## Plano: Corrigir espacamento da sidebar (itens colados na borda)

### Alteracoes em `src/layouts/ClientLayout.tsx`

Linha 23: Nav container
- `py-4` → `py-6` (mais respiro vertical apos o header)
- `space-y-1` → `space-y-1.5`

Linha 28: Nav items
- `px-3 py-2` → `px-4 py-2.5` (area de clique maior, melhor alinhamento com header px-6)

