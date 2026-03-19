

## Problema

Quando todos os itens do checklist de uma etapa são marcados (100%), o **texto da porcentagem atualiza** corretamente, mas a **barra de progresso visual não reflete** essa mudança. Isso acontece porque:

1. O `StageProgress` só aplica a barra gradiente para etapas com `status === 'in_progress'`. Etapas com outros status mostram cor sólida sem considerar o progresso do checklist.
2. Quando o progresso atinge 100% via checklist, o `status` da etapa no banco continua como `in_progress` — a barra deveria mudar visualmente para "completo" mas não muda porque o status não é atualizado automaticamente.

## Solução

Duas correções complementares:

### 1. StageProgress: usar progresso do checklist para todas as etapas
Modificar `StageProgress` para que a barra reflita o progresso calculado pelo checklist independente do status da etapa. Quando `progress === 100`, mostrar a barra com cor de "concluído" (`bg-status-active`), mesmo que o status no banco ainda seja `in_progress`.

### 2. Auto-atualizar status da etapa quando checklist atinge 100%
No `checklistStore` (ou no componente que faz toggle), quando o progresso de uma etapa atinge 100%, atualizar automaticamente o status da etapa para `completed` no store (e idealmente no banco). Quando sai de 100%, reverter para `in_progress`.

### Arquivos a alterar

- **`src/components/StageProgress.tsx`** — Aplicar lógica de cor dinâmica baseada no progresso calculado (não apenas no status)
- **`src/stores/checklistStore.ts`** — Após toggle, verificar se o progresso da etapa atingiu 100% e atualizar o status da etapa correspondente no `projectStore`
- **`src/stores/projectStore.ts`** — Adicionar função `updateStageStatus(stageId, status)` para alterar o status da etapa no store

