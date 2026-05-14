
# Refino Apple-style — Portal do Cliente

Aplicar o checklist do diagnóstico como **refino editorial** (sem redesign). Preservar arquitetura, rotas, stores e o baseline travado da sidebar.

## Conflitos com baseline travado — não vou tocar

Estes itens do checklist original **violam memórias travadas** e ficam de fora desta entrega. Posso revisitar em sessão dedicada se você confirmar:

- **Sidebar 4 → 2 grupos.** Bloqueado por `mem://design/client-portal-baseline` e pelo teste `src/test/client-shell.test.ts`. Mantenho `Geral / Acompanhar / Decidir / Falar com a KL`.
- **Remover CommandPalette do header cliente.** Está no shell DS v3 baseline. Mantenho.
- **Tokenizar escala tipográfica em `index.css` com proibição global.** Mudança transversal de DS — fora de escopo de refino editorial.

## O que vai mudar (somente `/client/dashboard` + componentes filhos)

### 1. Hierarquia tipográfica do hero
`src/pages/client/ClientDashboard.tsx` — header da tela:
- H1 "Olá, {nome}": `text-[15px]` → `text-[28px] font-semibold tracking-[-0.02em] leading-none`.
- Linha de metadados: trocar `font-mono-data text-[11px]` por `text-[13px]` (Inter, sem mono). Mantém os mesmos dados.
- Remover botão preto "Revisar aprovações" do canto superior direito (CTA migra para dentro do card de obra — ver item 3).
- Remover bloco "{avgProgress}% progresso médio" do header (vira métrica do card hero).

### 2. Eliminar eyebrows uppercase do dashboard
Em `ClientDashboard.tsx`, `DashboardProjectSpotlight.tsx`, `DashboardActivityFeed.tsx` e bloco "Timeline das obras":
- Substituir `text-[10px] font-bold uppercase tracking-[0.07em] text-muted-foreground/60` por `text-[15px] font-semibold text-foreground` em sentence case ("Sua obra", "Atividade recente", "Cronograma").
- "Ver todas / Cronograma →" no canto direito perde o `uppercase tracking-wider` — vira `text-[12px] font-medium text-muted-foreground`.

### 3. Hero card da obra em destaque (`DashboardProjectSpotlight.tsx`)
- Nome da obra: `text-[15px]` → `text-[20px] font-semibold tracking-tight`.
- Stage label: `text-[9px]` → `text-[11px]` (acessibilidade).
- Stage bar height: `6px` → `8px`.
- Adicionar **CTA contextual de aprovações** dentro do footer do card quando `totalPendingApprovals > 0`: botão `Revisar N aprovação(ões) →` à direita do insight, substituindo o CTA removido do header. Recebe `pendingApprovals` e `approvalsHref` via props.

### 4. Reduzir motion stagger
Em `ClientDashboard.tsx`:
- Substituir `zone2/3/4/5Motion` (delays 0.15 → 0.48s) por um único `pageMotion = { initial:{opacity:0,y:8}, animate:{opacity:1,y:0,transition:{duration:0.2,ease:'easeOut'}} }` aplicado ao container raiz. Remover wrappers `motion.div` por zona.
- Manter `heroMotion` como está (já é leve).

### 5. Glifos em status hoje só sinalizados por cor
Em `DashboardProjectSpotlight.tsx` (footer "Xd atrasado / Xd restantes") e linha de metadados do header:
- Já existe `Clock` no card. Adicionar `AlertTriangle` (h-3 w-3) ao lado quando `daysLeft < 0`, e manter `Clock` para o resto. Garante que "atrasado" não dependa só do vermelho.

### 6. Tap targets mobile
- Botão chevron `h-8 w-8` no card hero → `min-h-11 min-w-11 md:h-8 md:w-8` (mantém densidade desktop, expande no mobile).

## O que **não** muda

- Rotas, navegação, stores, fluxos de dados.
- `DashboardQuickAccess`, `DashboardTodayCard`, `DashboardPendingActions`, `DashboardNextAction`, `DashboardActivityFeed`, `MiniGantt` — preservados como estão (sem consolidação destrutiva). A consolidação em "1 hero + 2 acessórios" sugerida no diagnóstico fica para uma sessão dedicada de redesign — fora de refino editorial.
- Vocabulário do portal (continua sem termos financeiros).
- Sidebar, shell e portais switcher.

## Arquivos tocados

- `src/pages/client/ClientDashboard.tsx`
- `src/components/client-dashboard/DashboardProjectSpotlight.tsx`
- `src/components/client-dashboard/DashboardActivityFeed.tsx` (apenas título de seção, se houver)

## Validação

- Rodar `bunx vitest run src/test/client-shell.test.ts` — deve continuar passando (não toco no shell).
- Conferir visual no preview `/client/dashboard` em 1660px e mobile.

## Atualização de memória

Após aplicar, atualizar `mem://design/client-portal-baseline` para registrar:
- Eyebrows uppercase **removidos** do dashboard (não regredir).
- H1 28px e stage label 11px como novo mínimo.
- CTA de aprovações vive dentro do hero card, não no header.
