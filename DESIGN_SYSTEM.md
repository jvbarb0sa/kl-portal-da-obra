# KL Control — Design System

> **"Clareza operacional em tempo real"**
> Sistema de gestão de obras com foco em densidade informacional, hierarquia visual clara e execução premium.

---

## 1. Fundamentos

### Filosofia
- **Clareza > Decoração** — cada elemento serve um propósito operacional
- **Densidade controlada** — muita informação, mas sempre hierarquizada
- **Consistência obsessiva** — mesmos tokens, espaçamentos e padrões em todo o sistema
- **Dark mode first-class** — todas as cores possuem variantes dark completas

### Base técnica
- **Framework**: React 18 + Vite + TypeScript
- **Styling**: Tailwind CSS v3 com tokens HSL em `index.css`
- **Componentes**: shadcn/ui com variantes customizadas
- **Animações**: Framer Motion (entrada de elementos, transições de página)
- **Ícones**: Lucide React (stroke-width padrão, tamanhos consistentes)

---

## 2. Cores

### Paleta primária

| Token | Light | Dark | Uso |
|-------|-------|------|-----|
| `--primary` | `8 81% 53%` | `8 81% 58%` | CTAs, links, ring de foco, sidebar accent |
| `--foreground` | `222 14% 16%` | `210 20% 93%` | Texto principal |
| `--background` | `224 14% 94%` | `228 16% 6%` | Fundo da aplicação (Layer 0) |
| `--card` | `0 0% 100%` | `226 14% 12%` | Superfícies de cards (Layer 1) |
| `--muted-foreground` | `215 18% 48%` | `215 14% 55%` | Texto secundário, labels |
| `--border` | `218 16% 86%` | `226 12% 20%` | Bordas de cards, inputs, dividers |

### Escala Black Haze (brand grey)
Escala proprietária de 11 tons, de `--black-haze-50` (quase branco) a `--black-haze-950` (quase preto). Usar para:
- Avatares: `bg-black-haze-200 dark:bg-black-haze-800`
- Progress tracks: `bg-black-haze-200 dark:bg-black-haze-800`
- Textos terciários: `text-black-haze-500`

### Navy (sidebar)

| Token | Valor | Uso |
|-------|-------|-----|
| `--navy` | `220 45% 15%` | Sidebar background, barras de progresso "realizado" |
| `--navy-hover` | `220 40% 20%` | Hover em items da sidebar |
| `--navy-active` | `220 38% 24%` | Item ativo na sidebar |

### Status — semânticas

| Token | Cor | Uso |
|-------|-----|-----|
| `--status-success` | Verde `142 71% 45%` | Ativo, aprovado, pago, concluído |
| `--status-warning` | Âmbar `38 92% 50%` | Aguardando, cooling, pendente |
| `--status-error` | Vermelho `0 84% 60%` | Risco, bloqueado, cancelado |
| `--status-info` | Azul `217 91% 60%` | Em andamento, agendado |

### Charts

5 cores sequenciais (`--chart-1` a `--chart-5`) + `--chart-axis` e `--chart-grid`.

---

## 3. Tipografia

### Base
- `font-size: 14px` no `<html>` — todos os `rem` são relativos a isso
- Font family: `Inter` via `--font-display`
- `-webkit-font-smoothing: antialiased`

### Escala de texto

| Classe | Tamanho | Uso |
|--------|---------|-----|
| `text-[22px]` | 22px | Títulos de página (`page-title`) |
| `text-lg` (18px) | 18px | Títulos de modais/dialogs |
| `text-[14px]` | 14px | Títulos de seções em cards |
| `text-[13px]` | 13px | Corpo de tabelas, nomes em listas |
| `text-[12.5px]` | 12.5px | Nomes em listagens compactas |
| `text-[12px]` | 12px | Valores monetários, dados tabulares |
| `text-[11px]` | 11px | Section labels, cabeçalhos de tabela |
| `text-[10px]` | 10px | Micro-labels, contadores, badges |
| `text-xs` (12px) | 12px | Fallback para dados gerais |

### Regras
- **Valores numéricos/monetários**: sempre usar `font-mono-data` (tabular-nums) para alinhamento
- **Section labels**: `text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground/45`
- **Page title**: `text-[22px] font-semibold tracking-[-0.4px] leading-[1.2]`
- **Nunca** usar font-sizes acima de 22px (exceção: KPIs em hero podem ir até 28px)

---

## 4. Espaçamento

### Padrão de página
- Padding de página: `p-5 md:p-7`
- Gap entre seções: `space-y-6`

### Padrão de card/panel
- Padding interno: `px-5 py-3.5` (header), `px-4 py-3` (body compacto)
- Gap entre items em row: `gap-2.5` (tight) / `gap-3` (normal) / `gap-4` (relaxed)

### Grid patterns
- Summary strips: `grid grid-cols-2 md:grid-cols-4 gap-3`
- KPI rows: `grid grid-cols-3 gap-3`
- Filter bars: `flex flex-col md:flex-row gap-3`

---

## 5. Superfícies (Surface System)

Hierarquia de 5 camadas de superfície:

| Classe | Propósito | Border | Shadow |
|--------|-----------|--------|--------|
| `.panel` | Card padrão (uso mais comum) | `border-border` | Sutil, hover eleva |
| `.surface-hero` | Bloco de identidade no topo da página | `border-border/80` | Médio |
| `.surface-primary` | Conteúdo dominante | `border-border/70` | Leve |
| `.surface-support` | Info secundária/compacta | `border-border/50` | Mínimo |
| `.surface-stream` | Items de lista/timeline | `border-border/40` | Nenhum |

### Regras
- `border-radius: 6px` em TUDO (via `--radius: 6px`)
- Nunca usar `rounded-full` em containers (apenas em avatares circulares e progress bars)
- Glass effects: `.glass` (backdrop-blur + transparência) para overlays

---

## 6. Componentes — Padrões

### PageHero
Bloco de identidade no topo de cada página. Contém:
- Título (`page-title`)
- Subtítulo (`page-subtitle`)
- Ações (botões à direita)
- Animação de entrada via Framer Motion (`opacity: 0, y: 12` → `opacity: 1, y: 0`)

### Summary Strip
Faixa de KPIs logo abaixo do PageHero:
- Grid responsivo `grid-cols-2 md:grid-cols-4`
- Cada card: `.panel px-4 py-3 flex items-center gap-3`
- Ícone em `w-8 h-8 rounded-md bg-secondary`
- Valor: `text-[22px] font-bold font-mono-data`
- Label: `text-[10px] text-muted-foreground`

### StatusBadge
Badge semântico com cores por status:
- Padrão: `Badge variant="outline"` + classes de cor
- Light: `bg-emerald-50 text-emerald-600 border-emerald-200`
- Dark: `bg-emerald-500/10 text-emerald-400 border-emerald-500/20`
- Tamanho: `text-[10px] font-semibold px-2 py-0.5`

### Tabelas
- Header: `bg-secondary`, `text-[11px] uppercase tracking-wider`
- Body: `text-[13px]`, rows com `hover:bg-muted/50`
- Dividers: `border-border/50`
- Sorting: ícones `ArrowUpDown/ArrowUp/ArrowDown` no header

### Cards de listagem (mobile)
- Container: `.panel p-4`
- Avatar + nome + status no topo
- Metadados em `space-y-1.5 text-xs text-muted-foreground`
- Ícones de 3×3px ao lado dos dados
- Animação de entrada escalonada: `delay: i * 0.04`

### Avatares
- **Empresas (`ClientAvatar`)**: Quadrado arredondado (6px), fundo colorido via hash do nome, iniciais em branco. Suporta `logoUrl` com fallback.
- **Usuários (`UserAvatar`)**: Quadrado arredondado, avatar de imagem ou iniciais em `bg-primary/10`
- Tamanhos comuns: `h-7 w-7` (inline), `h-8 w-8` (tabela), `h-10 w-10` (card), `h-14 w-14` (spotlight)

### Modais/Dialogs
- **SEMPRE Dialog (pop-up central)**, NUNCA Drawer (bottom sheet)
- Max width: `sm:max-w-lg`
- Max height: `max-h-[85vh] overflow-y-auto`
- Confirmações destrutivas: exigir digitação do nome do item

### Charts/Gráficos
- Preferir visualizações customizadas com CSS/HTML sobre bibliotecas de chart
- Barras horizontais com progress tracks em `bg-black-haze-200`
- Export button: `ChartExportButton` com html2canvas
- Footer summary com mini progress bar global
- Valores monetários em `font-mono-data`

---

## 7. Animações

### Framer Motion — padrões de entrada

| Elemento | Initial | Animate | Delay |
|----------|---------|---------|-------|
| Page hero | `y: 12, opacity: 0` | `y: 0, opacity: 1` | `0` |
| Cards em lista | `y: 8, opacity: 0` | `y: 0, opacity: 1` | `i * 0.04` |
| Table rows | `y: 4, opacity: 0` | `y: 0, opacity: 1` | `i * 0.03` |
| Summary strip items | `y: 8, opacity: 0` | `y: 0, opacity: 1` | `i * 0.05` |

### Transitions CSS
- Background/color: `0.15s ease`
- Box-shadow: `0.2s ease`
- Progress bars: `transition-all duration-500`

### Keyframes utilitários
- `fade-in`: translateY(10px) → 0
- `shake`: vibração horizontal (erro de formulário)
- `collapsible-open/close`: para accordions

---

## 8. Responsividade

### Breakpoints
- Mobile: `< 768px` (detectado via `useIsMobile`)
- Desktop: `≥ 768px`

### Regras mobile
- Tabelas → cards verticais
- Gantt → feed de timeline vertical
- Modals mantêm-se como Dialog (nunca drawer/bottom sheet)
- Sidebar colapsa, bottom nav aparece
- Hero blocks dominam com status/progresso/prazos imediatos
- `text-sm` ou menor para body text

---

## 9. Ícones

### Biblioteca: Lucide React
- Tamanho padrão inline: `h-4 w-4`
- Em section headers: `h-3 w-3` ou `h-3.5 w-3.5`
- Em cards de KPI: `h-4 w-4` dentro de container `w-8 h-8 rounded-md bg-secondary`
- Sempre usar `shrink-0` quando ao lado de texto truncável

---

## 10. Formulários

### Padrão
- shadcn/ui `Form` + react-hook-form + zod
- Labels: `<Label>` component
- Inputs: full-width, `pl-9` quando com ícone à esquerda
- Validação: zod schema, erros inline

### Wizards
- Steps em linha horizontal com ícones e labels
- Navegação: Voltar / Próximo / Enviar
- Step ativo: `bg-primary/10 text-primary`
- Step completado: `text-primary cursor-pointer`

---

## 11. Regras absolutas

1. **Nunca** usar cores hardcoded em componentes — sempre tokens do design system
2. **Nunca** usar Drawer/bottom sheet — sempre Dialog (pop-up central)
3. **Nunca** usar `rounded-full` em containers — apenas em avatares circulares
4. **Sempre** usar `font-mono-data` para valores numéricos/monetários
5. **Sempre** animar entradas com Framer Motion (staggered)
6. **Sempre** suportar light + dark mode via tokens CSS
7. **Sempre** usar `border-radius: 6px` em cards e containers
8. **Sempre** usar `panel` class para cards padrão
9. **Sempre** usar StatusBadge para status semânticos (nunca badges genéricos)
10. **Sempre** incluir estados empty com ícone + texto + CTA

---

## 12. Nomenclatura (pt-BR)

| Inglês | Português (usado no sistema) |
|--------|------------------------------|
| Projects | Obras / Projetos |
| Clients | Empresas |
| Stages | Etapas |
| Budget | Orçamento |
| Spent | Realizado |
| Team | Equipe |
| Dashboard | Painel / Centro de Comando |
| Timeline | Linha do Tempo |
| Approvals | Aprovações |
| Documents | Documentos |
| Costs | Custos |
| Installments | Parcelas |
