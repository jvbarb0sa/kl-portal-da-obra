---
name: Client Portal Baseline (Locked)
description: Baseline visual travado do Portal do Cliente — não regredir para versões anteriores
type: constraint
---

# Portal do Cliente — Baseline Travado

Esta é a versão **oficial e travada** do Portal do Cliente. Qualquer edição futura DEVE preservar estas decisões. **Nunca** voltar para layouts anteriores.

## Shell oficial (definitivo)
- **Seções da sidebar:** `Geral` · `Acompanhar` · `Decidir` · `Falar com a KL`.
- **Itens de navegação:** `Resumo`, `Obras`, `Atualizações`, `Documentos`, `Aprovações`, `Chamadas`, `Equipe`.
- **Proibido reintroduzir** (qualquer um destes termos no `ClientLayout.tsx` quebra o teste `src/test/client-shell.test.ts`):
  - `PRINCIPAL`, `OPERACIONAL` (labels de seção legados)
  - `Visão Geral`, `Minhas Obras`, `Equipe Técnica`, `Cronograma` (labels de item legados)
  - `Portal do cliente` (eyebrow já banido)

## Shell (`src/layouts/ClientLayout.tsx`)
- Alinhado ao DS v3 / Internal Panel (mesma densidade).
- Tokens semânticos: `sidebar-primary`, `sidebar-accent`, `border`, `muted-foreground`.
- Tipografia header: títulos de seção em `text-[13px]`.
- **SEM** eyebrow "Portal do cliente" no header (desktop ou mobile).
- `MenuBadge` e `SidebarNavItem` usam `font-mono-data` para números.

## PortalSwitcher (`src/components/PortalSwitcher.tsx`)
- Segue hierarquia de botões DS v3.

## Dashboard (`src/pages/client/ClientDashboard.tsx` + `DashboardHeroCard.tsx`)
- **Hero único consolidado (Apple-style):** quando há obra ativa, o dashboard mostra **um único `DashboardHeroCard`** que responde "o que importa agora?" em 4 camadas verticais: (1) decisão primária com CTA, (2) status line + última atualização, (3) lista compacta de demais pendências (até 3 + overflow), (4) nav inline `Obras · Documentos · Cronograma · Equipe`. Não voltar a fragmentar em `DashboardQuickAccess` + `DashboardNextAction` + `DashboardTodayCard` + `DashboardPendingActions` (esses 4 componentes ficam como código morto para rollback, **não devem ser reimportados** no dashboard).
- Zero-state denso: quando não há obras ativas, manter painel operacional com contagens (documentos, chamadas) — **nunca** colapsar para tela vazia.
- **Hierarquia tipográfica (Apple-style refino):**
  - H1 "Olá, {nome}": `text-[28px] font-semibold tracking-[-0.02em] leading-none`. Não regredir para 15px.
  - Linha de metadados: `text-[13px] text-muted-foreground` (Inter). **Sem `font-mono-data`** em narrativa.
  - Títulos de seção do dashboard ("Sua obra", "Atividade recente", "Cronograma"): `text-[15px] font-semibold text-foreground` em sentence case. **Proibido** reintroduzir eyebrow `text-[10px] uppercase tracking-[0.07em]`.
  - Links "Ver tudo / Ver todas": `text-[12px] font-medium`, **sem uppercase**.
- **CTA de aprovações vive dentro do card hero da obra** (footer do `SpotlightCard`), não no header da tela. Não recolocar o botão preto solto no canto superior direito.
- **Motion:** uma única animação `fade-up duration:0.2` por bloco. Não reintroduzir cascata `delay 0.15 → 0.48s`.
- **Hero card da obra (`DashboardProjectSpotlight`):** nome da obra `text-[22px] tracking-[-0.02em]`, stage bar `8px`, stage label `text-[11px]` mínimo. Progresso renderizado como **SVG Activity Ring** (não número solto). Card sem borda dura — `ring-1 ring-border/40 + shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.08)]` (estilo Apple Wallet). Glifo `AlertTriangle` obrigatório quando `daysLeft < 0` (status nunca só por cor).
- **Tap targets:** chevron do hero card usa `min-h-11 min-w-11` no mobile.

## Tour (`src/components/ClientTour.tsx`)
- Auto-trigger no load está **desativado**. Não reintroduzir `useEffect` que abre o tour automaticamente.

## Documentos (`src/pages/client/ClientDocuments.tsx`)
- Toolbar com **segmented control** compacto (estilo macOS/Linear).
- Container `bg-secondary/60`, raio `rounded-[6px]`, altura `h-8`.
- Active state: `bg-card` + borda sutil. **Sem** underline, **sem** uppercase.
- Labels em `text-[12px] font-medium`.
- Search à esquerda (h-8), filtros à direita (h-8).

## Regra
Se uma futura solicitação parecer pedir mudança em qualquer um destes pontos, **confirmar com o usuário antes** de alterar. Não "melhorar" estes elementos sem pedido explícito.
