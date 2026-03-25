

## Plano: Indicador de prazo consumido/economizado no tooltip do Gantt

### O que muda
Ao passar o mouse sobre uma barra de projeto ou etapa na timeline (Gantt), o tooltip mostrará uma linha extra indicando quanto do prazo foi consumido vs. o planejado.

### Lógica
- **Dias planejados**: `differenceInDays(endDate, startDate)`
- **Dias consumidos**: `differenceInDays(hoje, startDate)` (limitado ao máximo dos dias planejados se já finalizou)
- **Delta**: `diasPlanejados - diasConsumidos`
  - Positivo → "X dias adiantado" (verde)
  - Zero → "Dentro do prazo" (neutro)
  - Negativo → "X dias de atraso" (vermelho/warning)
- Para etapas/projetos `completed`: usar `endDate` real como referência em vez de `hoje`
- Para etapas `pending`: não mostrar (ainda não começou)

### Alterações

**1. `src/components/GanttTooltip.tsx`**
- Calcular `daysElapsed` e `delta` dentro do componente
- Renderizar linha extra abaixo do status/progresso com texto colorido:
  - `⏱ 12 de 30 dias · 18d adiantado` (verde)
  - `⏱ 35 de 30 dias · 5d de atraso` (vermelho)

### Escopo
- 1 arquivo editado (`GanttTooltip.tsx`)
- Nenhuma migração, nenhum componente novo

