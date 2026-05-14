## Auditoria de performance — `/internal/dashboard`

### Sinais coletados (preview, dev mode)

- 98 scripts no boot · 1 368 KB JS · FCP 5,8 s · DOM 1 151 nós depois de hidratado · 9 fetches Supabase paralelos não-cacheados (~2,5 s cada)
- CPU profile durante scroll: **zero long tasks** — runtime saudável, gargalo é **boot + first paint**

### Top 4 gargalos (causa → arquivo)

**1. ProjectMap (Leaflet) carregado eager — bloco abaixo do fold**
`src/components/ProjectMap.tsx` importa `leaflet` (53 KB) + CSS (30 KB) síncronos no chunk do Dashboard. O mapa só fica visível após scroll, mas é baixado e instanciado já no boot.

**2. `InternalDashboard.tsx` (883 linhas) sem nenhuma memoização**
Linhas 124–199: `enrichedProjects.map(...)`, `attentionItems`, `stagesByLeader`, `recentUpdates`, `projectMap`, `avgProgress` recalculados **a cada render**. Como `useProjectStore` (Zustand) emite a cada update (custos, atualizações, presença), todo o pipeline re-roda. Zero `useMemo`, zero `useCallback`, zero `React.memo`.

**3. Cards filhos re-renderizando à toa**
`SmartKpiCard`, `ProgressRing`, `RadialGauge`, `StageMiniBars`, `MiniGantt` recebem props derivadas. Sem `React.memo`, eles re-renderizam quando qualquer parte do store muda (ex.: chega 1 mensagem de chat por presença).

**4. `framer-motion` (103 KB) no caminho crítico**
Importado direto pra `stagger`/`fadeUp` simples. Não é gargalo prioritário, mas o custo de download é desproporcional ao uso.

---

### Correções propostas (cirúrgicas, sem redesign)

| # | Onde | O quê | Ganho esperado |
|---|---|---|---|
| A | `InternalDashboard.tsx` | Lazy-load do `ProjectMap` via `React.lazy` + `<Suspense>` com placeholder de altura fixa (320px, evita CLS) | −83 KB no boot, FCP −400 ms |
| B | `InternalDashboard.tsx` | Envolver derivações pesadas em `useMemo`: `enrichedProjects`, `attentionItems`, `overloadedMembers`, `recentUpdates`, `kpis`. Deps: `projects`, `costs`, `updates`, `calls`, `today` | −60 % de cálculo por re-render |
| C | `SmartKpiCard`, `ProgressRing`, `RadialGauge`, `StageMiniBars`, `MiniGantt` | Aplicar `React.memo` (props já são primitivas/estáveis). Sem mudar API. | Re-renders desnecessários eliminados |
| D | `InternalDashboard.tsx` | Extrair `getProjectPriority`, `getNextStep`, `getProjectSpent` lookups num único `useMemo` com map por id (evita N×M loops) | −30 % CPU em projetos com muitas etapas |

### Não vai mudar (fora do escopo)

- **Fetches Supabase 2,5 s cada** — backend/RLS, não componente. Sugestão futura: aumentar `staleTime` no React Query e enable `refetchOnWindowFocus: false` no `DataProvider`. Reportar à parte se quiser.
- **`framer-motion`** — manter (uso editorial pequeno, troca por CSS dá ganho marginal).
- **Conteúdo, copy, layout, vocabulário, DS** — intactos. Sem redesign.

### Validação após patch

Re-rodar `browser--performance_profile` no `/internal/dashboard`. Critério de sucesso:

- Scripts ≤ 90 (de 98)
- FCP < 5,0 s (de 5,8 s)
- Sem regressão visual (screenshot lado a lado do bloco "Localização das Obras" + KPIs)
- Sem long task durante scroll (já era 0, manter)

### Entregável

Diff em **2 arquivos** (`InternalDashboard.tsx` + um wrapper lazy do mapa) + tabela antes/depois.
