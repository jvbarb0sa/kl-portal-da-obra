

## Plano: Refinamento visual completo da Agenda — 9 correções

### Problemas e soluções

1. **Profundidade zero** — Page bg, calendar container e cells são todos `bg-background`/`bg-card` sem distinção.
   - Page wrapper: `bg-secondary/30` (tom mais escuro)
   - Calendar container (main): `bg-card` (superfície elevada)
   - Cells do mês: `bg-card` para dias no mês, `bg-secondary/40` para fora do mês
   - Weekday header: `bg-secondary/50` para diferenciar do grid

2. **Header grudado** — `h-14` com `py` mínimo, controles colados na grade.
   - Aumentar para `h-16`, adicionar `px-6` e separação visual com `bg-secondary/40` no header
   - Título em linha separada ou com `ml-4` e peso visual maior (`text-[18px]`)

3. **"Hoje" parece alerta** — Círculo sólido coral (`bg-primary`) lê como erro.
   - Trocar para `ring-2 ring-primary bg-primary/10 text-primary` (anel + tint sutil) em MonthView e AgendaListView
   - WeekView: manter círculo sólido apenas no número do header (padrão Google), mas usar `bg-primary/8` no fundo da célula

4. **Células sem respiração** — `p-1` é apertado, sem diferenciação visual.
   - Padding: `p-1.5 md:p-2`
   - Fora do mês: `bg-secondary/40` + `text-muted-foreground/25` nos números
   - Hover: `bg-secondary/70` ao invés de `/50`

5. **Weekday header chato** — Labels `text-[10px] text-muted-foreground/50` sem peso.
   - Aumentar para `text-[11px]`, cor `text-muted-foreground/70`, `py-3`, fundo `bg-secondary/50`
   - Font-weight `font-bold` ao invés de `font-semibold`

6. **Evento "Alinhamento" usa pill vermelha saturada** — `call` e `meeting` usam `--chart-1` que é a cor primary/coral.
   - Separar: `meeting` continua `--chart-1`, `call` muda para `--chart-5` ou outro tom diferenciado
   - Verificar se `pillClass` não está usando a mesma cor que `bg-primary`

7. **Checkboxes dos filtros coloridos** — Checkbox preenchido com a cor do tipo polui visualmente.
   - Redesenhar: checkbox neutro (`border-border`, check com `text-foreground`) + swatch circular de cor (8px) separado ao lado do label

8. **Sidebar sem header próprio** — "FILTROS" flutua sem contexto.
   - Adicionar header com `bg-secondary/50 px-4 py-3 border-b border-border` contendo título "Filtros" e botão "Limpar"
   - Separar header do conteúdo scrollável

9. **Falta footer do calendário** — Grade termina abrupta.
   - Adicionar barra inferior `h-8 bg-secondary/30 border-t border-border` com contagem de eventos visíveis (ex: "12 eventos") e timezone

### Arquivos alterados

| Arquivo | Mudanças |
|---------|----------|
| `InternalAgenda.tsx` | Header height, sidebar header, footer, page bg |
| `MonthView.tsx` | Cell padding, weekday header, today indicator, out-of-month cells |
| `WeekView.tsx` | Today indicator refinement, weekday header styling |
| `AgendaListView.tsx` | Today indicator refinement |
| `types.ts` | Separar cor de `call` vs `meeting` |
| `EventBlock.tsx` | Nenhuma mudança estrutural necessária |

### Detalhes técnicos

- Profundidade via camadas de cinza: page `bg-secondary/30` → container `bg-card` → headers `bg-secondary/50`
- Nenhuma shadow adicionada (conforme design system)
- Checkbox refatorado: `<div class="h-2 w-2 rounded-full" style={accent-color} />` como swatch + checkbox neutro padrão
- Footer: componente inline no `InternalAgenda.tsx`, exibe `{visibleEvents.length} eventos`

