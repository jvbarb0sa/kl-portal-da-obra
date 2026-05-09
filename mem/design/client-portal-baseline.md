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

## Dashboard (`src/pages/client/ClientDashboard.tsx` + `DashboardQuickAccess.tsx`)
- Zero-state denso: quando não há obras ativas, manter painel operacional com contagens (documentos, equipe, chamadas) — **nunca** colapsar para tela vazia.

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
