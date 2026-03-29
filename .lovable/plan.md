

# Refinamento do Client Dashboard — Craft 2x

## Resumo
Refinar visual hierarchy, status colors, progress bars, animations e hover states no dashboard do cliente, mantendo 100% da identidade KL (fontes, cores, sidebar, hero coral).

## Arquivos a editar

### 1. `DashboardHero.tsx` — Hero refinado
- Greeting: `fontSize: 36`, `fontWeight: 800`
- Texture SVG: reduzir opacidade para `0.06`
- Adicionar overlay gradiente: `linear-gradient(135deg, transparent 60%, rgba(0,0,0,0.12))`
- Pulsing dot antes do subtitle (keyframe scale 1→1.4→1, 2s infinite)
- KPI chips: `backdropFilter: blur(12px)`, `background: rgba(0,0,0,0.18)`
- Separadores verticais KPI: `rgba(255,255,255,0.15)` (ja existem, ajustar)
- KPI values: `fontSize: 32`, `fontWeight: 800`, font monospace
- KPI labels: `fontSize: 10`, `letterSpacing: 0.1em`, `color: rgba(255,255,255,0.55)`
- Counter animation: delay 250ms, duration 750ms easeOutExpo

### 2. `DashboardProjectSpotlight.tsx` — Status + Progress bar + Hierarchy
- **Status badges** — novo sistema sem teal:
  - `active`: `bg: rgba(232,71,42,0.1)`, `color/border: #e8472a` (coral da marca)
  - `completed`: green fica
  - `risk/lost`: red fica
  - Remover verde do "Em andamento" — usar coral
- **Progress bar principal**: solid `#e8472a` (sem gradiente navy→coral), height 6px
- Shimmer mantém
- **Progress bar compact cards**: solid `#e8472a`, height 4px
- Percentage: `fontWeight: 700`, monospace
- "PROGRESSO" label: `fontSize: 10`, `letterSpacing: 0.1em`
- **Project name**: `fontSize: 20`, `fontWeight: 700`
- Adicionar subtitle placeholder: `"Av. Paulista, 1000 · Residencial"` em 13px muted
- Footer: insight + dias restantes (ja existe, manter)
- **Compact cards**: hover `translateY(-2px)` + `boxShadow: 0 4px 14px rgba(0,0,0,0.08)` + `border` darker, transition 0.18s
- Progress bar animation: width 0→value, 900ms, delay 350ms
- Stagger animation: featured delay 70ms, each grid card +55ms

### 3. `DashboardQuickAccess.tsx` — Limpar hierarchy interna
- Texture diagonal: opacidade reduzida para `0.05`
- Badge chip: `background: #ffffff`, `color: #e8472a`, `borderRadius: 20`
- Icon container: `background: rgba(255,255,255,0.15)`, `borderRadius: 10`

### 4. `DashboardActivityFeed.tsx` — Sem mudancas significativas (ja esta limpo)

### 5. `ClientDashboard.tsx` — Stagger animations
- Hero: delay 0ms
- Spotlight: delay 70ms
- Zone 3: delay com stagger de +55ms por card
- `duration: 380ms`, `easing: cubic-bezier(0.4, 0, 0.2, 1)`

### 6. `ClientLayout.tsx` — Sidebar ajustes
- Hover transition: `100ms` (mais responsivo, ja esta 200ms → mudar para 150ms)
- Section labels ("PRINCIPAL", "OPERACIONAL"): `letterSpacing: 0.12em`

### 7. `GlobalSearch.tsx` — Search focus
- Focus: `border-color: #e8472a`, `boxShadow: 0 0 0 3px rgba(232,71,42,0.15)`
- Placeholder: "Buscar obras, documentos, equipe..."
- Hint `⌘K` no input (11px, monospace, muted)

## Detalhes tecnicos

- Nenhum import de fonte nova
- Nenhuma cor nova fora da paleta existente
- Status "Em andamento" muda de verde/teal para coral (marca)
- Progress bars: solid coral, sem gradiente
- Todas as animacoes usam framer-motion (ja importado)
- Nomes placeholder: "Ed. Lotus Tower", "Residencial Canopus" virao do mock data — nao alterar nomes reais vindos do banco

