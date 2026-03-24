

## Checklist nas Etapas — Persistência + CRUD

### Problema Atual
O checklist dentro das etapas existe visualmente, mas:
1. **Toggle não persiste** — `toggleChecklistItem` só atualiza um store local em memória. Recarregar a página perde tudo.
2. **Não há como adicionar itens** — nenhum input para criar novos itens de checklist em uma etapa.
3. **Não há como remover itens** — sem botão de delete.
4. **Stage status não persiste** — quando checklist completa 100%, o `updateStageStatus` só atualiza o store local, não o banco.

### Correções

#### 1. `src/stores/checklistStore.ts` — Persistir toggle no banco
- Dentro de `toggleChecklistItem`, além de atualizar o store local (otimista), fazer `supabase.from('checklist_items').update({ completed: !current }).eq('id', itemId)`.
- Fazer o mesmo para `updateStageStatus` — chamar `supabase.from('stages').update({ status }).eq('id', stageId)`.
- Invalidar React Query cache (`stages`) após mutação para manter tudo sincronizado.

#### 2. `src/pages/internal/InternalProjectDetail.tsx` — Adicionar/remover itens
- Na seção de checklist expandida de cada `StageRow`, adicionar um input inline no final da lista para criar novo item (Enter para confirmar).
- Cada item ganha um botão `X` sutil ao hover para deletar.
- Insert: `supabase.from('checklist_items').insert({ id: crypto.randomUUID(), stage_id, label, order, completed: false })`.
- Delete: `supabase.from('checklist_items').delete().eq('id', itemId)`.
- Invalidar cache `stages` após cada operação.

#### 3. `src/hooks/useSupabaseMutations.ts` — Hooks dedicados
- Criar `useToggleChecklistItem`, `useAddChecklistItem`, `useDeleteChecklistItem` com invalidação de `['stages']`.

### Arquivos modificados
- `src/stores/checklistStore.ts` — persistência do toggle + status
- `src/pages/internal/InternalProjectDetail.tsx` — UI de add/remove itens
- `src/hooks/useSupabaseMutations.ts` — mutation hooks para checklist

