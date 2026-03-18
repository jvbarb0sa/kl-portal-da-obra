

## Plano: Checklist atualiza progresso geral do projeto

### Problema atual
O checklist no `InternalProjectDetail.tsx` usa um `checklistOverrides` local (module-level) que não afeta o `stage.progress` nem o `getProjectProgress()`. Ou seja, marcar/desmarcar itens não reflete no progresso geral exibido na timeline, dashboard, etc.

### Solução
Criar um store compartilhado de estado do checklist que todas as páginas (internas e cliente) consumam. Quando um checklist muda, o progresso da etapa e do projeto são recalculados automaticamente.

### Alterações

1. **Criar `src/stores/checklistStore.ts`**
   - Store simples com `useSyncExternalStore` (React 18 nativo, sem dependências extras)
   - Armazena overrides de checklist items (`Record<string, boolean>`)
   - Exporta:
     - `toggleChecklistItem(itemId, defaultValue)` — alterna o estado
     - `getChecklistItemState(itemId, defaultValue)` — retorna estado atual
     - `useChecklistStore()` — hook que re-renderiza ao mudar
   - Exporta `getStageProgressWithChecklist(stage)` — recalcula progresso da etapa baseado nos itens do checklist (se tem checklist: % = itens concluídos / total × 100; se não tem: usa `stage.progress` original)
   - Exporta `getProjectProgressWithChecklist(projectId)` — média dos progressos recalculados de todas as etapas

2. **Atualizar `src/pages/internal/InternalProjectDetail.tsx`**
   - Remover `checklistOverrides` e `useChecklistState` locais
   - Importar e usar o store compartilhado
   - Substituir `getProjectProgress` por `getProjectProgressWithChecklist` para o progresso geral
   - Atualizar `StageRow` para usar progresso recalculado na barra de progresso da etapa

3. **Atualizar `src/pages/client/ClientProjectDetail.tsx`**
   - Substituir `getProjectProgress` por `getProjectProgressWithChecklist` para que o progresso no portal do cliente também reflita mudanças

4. **Atualizar páginas que usam `getProjectProgress`**
   - `InternalDashboard.tsx`, `InternalProjects.tsx`, `ClientProjects.tsx` — substituir por `getProjectProgressWithChecklist` para consistência global

5. **Atualizar `StageProgress` component**
   - Receber progresso recalculado (já vem via props dos stages, mas garantir que `stage.progress` reflita o valor do checklist ao ser passado)

### Como funciona
- Etapa com checklist: progresso = (itens marcados / total) × 100
- Etapa sem checklist: mantém `stage.progress` original
- Progresso do projeto: média de todas as etapas (mesmo cálculo atual, mas com valores atualizados)
- Estado persiste na sessão (module-level), reseta ao recarregar a página

