

# Plano: Edição completa de etapas do projeto

## Problema
Atualmente, etapas só podem ser criadas e ter o status alterado. Não é possível editar nome, datas, responsável, ordem, nem excluir uma etapa.

## Solução

### 1. Criar mutations no backend (useSupabaseMutations.ts)
- **useUpdateStage**: mutation para atualizar nome, leaderId, startDate, endDate, order via `supabase.from('stages').update(...)` com optimistic update
- **useDeleteStage**: mutation para deletar etapa via `supabase.from('stages').delete()` com optimistic update e confirmação

### 2. Criar componente EditStageDialog
- Dialog com formulário pré-preenchido (mesmo layout do "Nova Etapa")
- Campos: nome, responsável (select), data início, data fim
- Botão de salvar e botão de excluir (com confirmação por nome, mesmo padrão já usado em projetos/clientes)

### 3. Atualizar StageRow no InternalProjectDetail.tsx
- Adicionar botão de edição (ícone Pencil) na linha da etapa
- Ao clicar, abre o EditStageDialog com os dados atuais
- Adicionar funcionalidade de reordenação: botões seta para cima/baixo que chamam useUpdateStage trocando a ordem entre etapas adjacentes

### Detalhes técnicos
- As RLS policies já permitem UPDATE e DELETE para usuários internos
- A tabela `stages` já possui todos os campos necessários
- Nenhuma migration necessária -- apenas código frontend e mutations

