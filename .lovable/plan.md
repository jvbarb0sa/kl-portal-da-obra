

## Sincronizar checklist com barra de progresso e Gantt

### Problema
Quando itens do checklist são marcados/desmarcados, o progresso atualiza nos cards e detalhes do projeto, mas **não** atualiza na barra de progresso (`StageProgress`) nem no gráfico Gantt (`GanttChart`). Ambos usam valores estáticos do mock em vez dos valores recalculados pelo checklist store.

### Mudanças

**1. `src/components/StageProgress.tsx`**
- Importar `getStageProgressWithChecklist` do checklist store
- Usar o progresso recalculado em vez de `stage.progress` para renderizar a barra e o gradiente de progresso de cada etapa

**2. `src/components/GanttChart.tsx`**
- Trocar import de `getProjectProgress` (mock) por `getProjectProgressWithChecklist` e `getStageProgressWithChecklist` (checklist store)
- Importar e chamar `useChecklistStore()` para se inscrever nas mudanças
- Substituir todas as referências a `getProjectProgress` por `getProjectProgressWithChecklist`
- Substituir `stage.progress` por `getStageProgressWithChecklist(stage)` nas barras de stage do Gantt

Essas duas mudanças garantem que qualquer toggle no checklist propaga imediatamente para a barra de progresso por etapa e para o Gantt.

