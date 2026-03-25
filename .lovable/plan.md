

## Plano: Melhorar Timeline com início de etapas, checklist items e datas corretas

### Problemas identificados
1. **Falta indicação de início de etapa** — só aparece quando a etapa é concluída (100%)
2. **Checklist items não aparecem na timeline** — cada item marcado deveria gerar uma entrada
3. **Datas/horas erradas** — a timeline usa datas genéricas (ex: `startDate` de stage como ISO sem hora real), resultando em horários aleatórios

### Solução

**1. Adicionar tipo `checklist` ao TimelineEntryType**
- `src/types/index.ts`: expandir `TimelineEntryType` para incluir `'checklist'`
- Adicionar campo `checklistLabel?: string` ao `metadata` do `TimelineEntry`

**2. Expandir `getProjectTimeline()` em `projectSelectors.ts`**
- **Início de etapa**: para toda etapa com status `in_progress` ou `completed`, gerar entrada tipo `stage_change` com título "Etapa iniciada: {nome}" usando `startDate`
- **Conclusão de etapa**: manter a entrada existente para etapas concluídas
- **Checklist items**: para cada item de checklist marcado como `completed`, gerar entrada tipo `checklist` com título "Checklist concluído: {label}" vinculado à etapa

**3. Corrigir datas e horas**
- Datas de stage (`startDate`, `endDate`) são tipo `date` no banco (sem hora) — ao converter para ISO, definir hora como `09:00` para início e `18:00` para conclusão, evitando `00:00` que aparece como hora aleatória por timezone
- Para documents (`uploadedAt` é `date`), aplicar mesma normalização
- Calls já têm `timestamp with time zone`, manter como está

**4. Adicionar `completed_at` ao checklist_items (migração)**
- Adicionar coluna `completed_at timestamptz` à tabela `checklist_items` para registrar quando cada item foi concluído
- Atualizar `toggleChecklistItem()` no `checklistStore.ts` para salvar `completed_at: new Date().toISOString()` quando marcado (ou `null` quando desmarcado)
- Usar esse timestamp na timeline para exibir data/hora corretas

**5. Atualizar `UpdateTimeline.tsx`**
- Adicionar configuração visual para o novo tipo `checklist` (ícone CheckSquare, label "Checklist")
- Incluir no filtro de categorias

### Arquivos alterados
- `src/types/index.ts` — novo tipo `checklist` em `TimelineEntryType`, campo `checklistLabel` em metadata
- `src/stores/projectSelectors.ts` — gerar entradas de início de etapa + checklist items
- `src/components/UpdateTimeline.tsx` — suporte visual ao tipo `checklist`
- `src/stores/checklistStore.ts` — salvar `completed_at` ao marcar/desmarcar
- **Migração**: adicionar coluna `completed_at` em `checklist_items`

### Escopo
- 4 arquivos editados, 1 migração de banco

