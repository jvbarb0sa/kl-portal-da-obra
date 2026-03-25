

## Plano: Permitir alterar status das etapas manualmente

### Problema
Hoje a `StatusBadge` na linha de cada etapa é apenas visual (read-only). O usuário não consegue mudar o status de uma etapa (Pendente, Em Andamento, Concluído, Bloqueado) pela interface.

### Solução
Substituir a `StatusBadge` estática por um **dropdown Select inline** — mesmo padrão já usado no `CostStatusSelect` — que permite trocar o status da etapa com confirmação.

### Alterações

**1. Criar `src/components/StageStatusSelect.tsx`**
- Componente similar ao `CostStatusSelect` existente
- Dropdown com as 4 opções: Pendente, Em Andamento, Concluído, Bloqueado
- Confirmação via AlertDialog antes de salvar
- Usa o hook `useUpdateStageStatus()` que já existe em `useSupabaseMutations.ts`
- Estilo inline compacto (sem borda, hover sutil) para caber na linha da etapa

**2. `src/pages/internal/InternalProjectDetail.tsx` — StageRow**
- Substituir `<StatusBadge status={stage.status} />` (linha 393) por `<StageStatusSelect stageId={stage.id} currentStatus={stage.status} />`
- Envolver o click do Select com `e.stopPropagation()` para não abrir/fechar o Collapsible ao interagir com o dropdown

### Escopo
- 1 arquivo criado (`StageStatusSelect`)
- 1 arquivo editado (`InternalProjectDetail`)
- Nenhuma migração necessária (hook e coluna já existem)

