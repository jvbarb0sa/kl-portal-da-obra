---
name: Mobile Rules (Portal Cliente)
description: Manifesto mobile Apple-HIG-aplicado para /client/*. Grade, tipografia mínima, touch targets ≥44pt, sem scroll-X em controles, safe-area top+bottom, bottom-nav fixa, inputs 44pt + 16px font (sem zoom iOS).
type: design
---

# Mobile Manifesto — Portal Cliente (`/client/*`)

Apple HIG aplicada. Vale só para mobile (`<768px`). Desktop/tablet mantêm densidade atual via `md:` reset.

## R1 — Grade & spacing
- Padding lateral de página: **px-5** (20px) sempre.
- Padding topo de página: **pt-6** (24px).
- Padding inferior: usar `<main pb-[calc(60px+env(safe-area-inset-bottom)+1.5rem)] md:pb-0>` no shell.
- Gap entre seções da página: **gap-7 / space-y-7** (28px) mobile, `md:gap-5` desktop.
- Gap título→conteúdo: **mt-3** (12px).
- Card interno: `p-5` mobile, `p-6` desktop. Nunca `p-4` em card com >2 linhas.

## R2 — Tipografia mínima
| Papel | Mobile | Peso |
|---|---|---|
| Display saudação | 26–28px | 700 |
| H1 página | 22px | 700 |
| Section eyebrow | 11px UPPER, tracking 0.12em | 600 |
| Card title | 15px | 600 |
| Body em fluxo | 14px | 400/500 |
| Meta/timestamp | 12px | 500 tabular |
| Bottom-nav label | 10px | 600 |

Nada <12px para texto lido em fluxo.

## R3 — Touch targets
- Alvo primário: **44×44pt mínimo**.
- Lista densa: 40pt com hit-area expandida (`before:absolute inset-0`).
- Bottom-nav: 60pt — OK.

## R4 — Sem scroll horizontal
**Proibido `overflow-x-auto` em controles.** Segmented com >4 itens → `flex flex-wrap gap-2` no mobile; pode voltar a linha em `sm:`.

## R5 — Safe-area
- `<main>` mobile: `pb-[calc(60px+env(safe-area-inset-bottom)+1.5rem)]`.
- `MobileHeader`: `padding-top: env(safe-area-inset-top)`.
- `MobileBottomNav`: `padding-bottom: env(safe-area-inset-bottom)`.

## R6 — Chrome estável
- **Bottom-nav NUNCA esconde no scroll.** Âncora permanente (iOS Mail/Settings/Notes).
- Header pode esconder com **opacidade** (transição 200ms), não translate full — evita salto de 48px.

## R7 — Ícones por contexto
- Nav primária: 18px · Ação header/card: 16px · Inline em texto: 14px · Status decorativo grande: 20–24px.
- Stroke 1.75 padrão; ativo 2.

## R8 — Inputs mobile
- Altura mínima **44px** (`h-11`).
- Font-size **≥16px** para evitar zoom automático iOS Safari.
- Utilitário disponível: `.input-mobile` em `src/index.css`.

## R9 — Dialogs (regra global: nunca drawer)
- Pop-up mantém forma. Conteúdo: `p-5` mobile, `p-6` ≥md.
- Footer: botões `w-full` empilhados no mobile, primário em cima.

## R10 — Animação mobile
- Sem hover-only, sem parallax. Estados via `active:`.
- Duração 180–240ms, easing `cubic-bezier(0.16, 1, 0.3, 1)`.

## Utilitários disponíveis (`src/index.css`)
- `.page-mobile` — padding correto + bottom safe-area
- `.section-block-mobile` — `mt-7` entre blocos
- `.section-title-mobile` — 15px mobile / 14px desktop
- `.input-mobile` — h-11/text-16 mobile, h-9/text-13 desktop
- `.segmented-wrap` — wrap mobile, nowrap ≥sm

## Critérios de aceite por rota cliente
- Zero `overflow-x-auto` em controle.
- Nenhum tap target primário <44px em 390×844.
- Última seção visível com 24px de respiro acima da bottom-nav.
- Body text ≥14px em fluxo.
- Header e bottom-nav respeitam `env(safe-area-inset-*)`.
