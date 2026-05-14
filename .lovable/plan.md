## Objetivo

Alinhar o header desktop de `/client/*` ao padrão de `/internal/*` para consistência visual entre portais.

## Diferenças atuais

| Item | Cliente (atual) | Interno (referência) |
|---|---|---|
| Altura | `h-12` (48px) | `h-[52px]` |
| Lado esquerdo | Mostra "Resumo" / nome da seção | Vazio (espaçador) |
| Padding horizontal | `px-5 md:px-7` | `px-7` |
| Sombra inferior | Nenhuma | `0 1px 3px rgba(0,0,0,0.06)` |
| Avatar | `rounded-[6px]` | `rounded-full` |

## Mudanças

**Arquivo:** `src/layouts/ClientLayout.tsx` (linhas 322–343)

1. Altura `h-12` → `h-[52px]`.
2. Remover o bloco do `currentSectionTitle` no header desktop e substituir por `<div className="flex-1" />` (a função `getCurrentSectionTitle` continua usada pelo `MobileHeader`, então fica).
3. Padding `px-5 md:px-7` → `px-7` (md only, igual ao interno).
4. Adicionar `style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}` e `gap-4` no `<header>`.
5. Avatar do header: `rounded-[6px]` → `rounded-full`.

O `MobileHeader` (linhas 310–320) **não é alterado** — o título da seção continua útil em mobile, igual ao padrão atual.

## Não-mudanças

- Sidebar, navegação, badges, vocabulário cliente: intactos.
- `MobileHeader`, `MobileBottomNav`, tour, onboarding: intactos.
- `getCurrentSectionTitle`: mantida (usada pelo mobile).

## Verificação

- Comparar visualmente `/internal/dashboard` e `/client/dashboard` — headers idênticos em altura, alinhamento, sombra e avatar.
- Mobile permanece com o título da seção visível.
