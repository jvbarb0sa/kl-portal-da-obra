## Diagnóstico

O `/internal/dashboard` já tem a maioria das listas **capadas em ≤6 itens** internamente (`Atenção Hoje` slice(0,5), `Obras que Exigem Ação` slice(0,6), `MiniGantt` slice(0,6), `DeadlineHeatmap` slice(0,6), `recentUpdates` slice(0,5), `upcomingCalls` slice(0,3)). Em listas tão curtas, **virtualização (react-window) adiciona mais DOM e custo de cálculo do que economiza** — wrappers absolute, ResizeObserver, scroll containers extras.

Os pontos onde **realmente** sobra DOM e custa INP hoje:

| # | Ponto | Problema | Correção |
|---|-------|----------|----------|
| 1 | `todayCalls.map(...)` (linha 703) | Sem cap. Em dia cheio renderiza N linhas. | Paginar: top 5 + botão "Ver mais (+N)" com `useState`. |
| 2 | `MiniGantt` recebe `enrichedProjects.map(...)` inteiro (linha 583) e só usa 6 | Aloca array de N×5 props + recalcula `globalStart/End` sobre N itens em todo render. | Pré-slicar para top 6 já no `useMemo` da página + `React.memo` no `MiniGantt`. |
| 3 | `DeadlineHeatmap` recebe `enrichedProjects.map(...)` inteiro (linha 468) e refaz `[...items].sort()` em N | Cópia + sort O(N log N) por render. | Pré-ordenar e slicar (top 6) no `useMemo` da página + `React.memo`. |
| 4 | `PendingDecisions` (linhas 514–553) | IIFE roda **2×** (uma só p/ contar no badge, outra p/ renderizar) e itera `blockedStages` sem cap. | Mover construção da lista para o `useMemo` central; cap em 8 + "Ver mais"; badge usa `.length` direto. |
| 5 | `recentUpdates` capado em 5, mas `[...updates].sort()` em todo render do useMemo | Recalcula sobre todos `updates` mesmo já cacheado | Manter no `useMemo` (já está) — apenas adicionar paginação opcional "Ver mais 5" se usuário expandir. |
| 6 | "Obras que Exigem Ação" (linha 380) cap=6, mas cada linha tem `ProgressRing`+`StageMiniBars`+motion.div | DOM pesado por linha; user pode querer ver mais sem ir p/ /projects | Paginação client: 6 inicial → +6 ao clicar "Mostrar mais". |

**Virtualização real (`react-window`) entra só** se algum bloco crescer além de ~30 itens visíveis. Hoje nenhum cresce. Vamos preparar **um helper `<VirtualList>`** (≈30 linhas, sem libs) e aplicar **somente** em "Obras que Exigem Ação" quando o usuário expandir além de 18 itens (`paginatedProjects.length > 18`). Abaixo disso, render direto.

## Escopo das alterações

Arquivos:
1. `src/pages/internal/InternalDashboard.tsx`
   - Adicionar `useState` para `attentionLimit`, `projectsLimit`, `updatesLimit`, `callsLimit` (defaults 5/6/5/5).
   - Mover `decisionItems` e versões pré-slicadas/ordenadas de `ganttItems`, `heatmapItems` para o `useMemo` central.
   - Substituir `.slice(0, 5)` hard-coded por `.slice(0, attentionLimit)` + footer "Mostrar mais (+N)" / "Mostrar menos".
   - Mesma mecânica nos 4 blocos paginados.
   - Em "Obras que Exigem Ação", se `projectsLimit > 18`, montar via `<VirtualList itemHeight={92}>`.

2. `src/components/dashboard/MiniGantt.tsx`
   - Remover `slice(0,6)` interno (já vem pré-slicado).
   - Envolver export com `React.memo` (props comparáveis por referência estável vinda do `useMemo`).

3. `src/components/dashboard/DeadlineHeatmap.tsx`
   - Remover sort+slice interno (já vem pronto).
   - `React.memo`.

4. `src/components/dashboard/PendingDecisions.tsx`
   - `React.memo`. Aceitar `items` já completo, sem lógica extra.

5. **Novo** `src/components/common/VirtualList.tsx` (~40 linhas)
   - Window virtualization sem dependência: usa `IntersectionObserver` + `transform: translateY`. Render só itens visíveis ± 4 buffer. Aplicado por opt-in apenas onde necessário.

## O que NÃO muda

- Sem mudança em layout, copy, design tokens, animações.
- Sem alterações em fetch / React Query / store.
- `framer-motion`, `Suspense` do `ProjectMap`, `ProgressRing`, `StageMiniBars` ficam iguais.
- Sem nova dependência npm.

## Validação

- `browser--performance_profile` antes/depois (DOM nodes, scripts, FCP, long tasks).
- `browser--start_profiling` → scroll do dashboard → `stop_profiling`: confirmar ausência de long tasks > 50ms ao expandir paginação.
- Screenshot visual: layout idêntico nos estados padrão (limites iniciais).
- Meta: DOM nodes −20% em dataset realista; INP de clique em "Mostrar mais" < 100ms.

## Entregável

Tabela antes/depois (DOM nodes, scripts, JS, FCP, INP estimado) + 5 arquivos editados/criados.
