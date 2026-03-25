

## Alterar Status de Custos

### Problema
Após lançar um custo, não há como mudar seu status (Pendente → Aprovado → Pago). A tabela de custos exibe o status mas ele é somente leitura.

### Solução
Tornar o `StatusBadge` na coluna de status clicável, abrindo um dropdown (Select) inline para alterar entre `pending`, `approved` e `paid`. A mudança persiste no banco via uma nova mutation `useUpdateCostStatus`.

### Mudanças

**1. `src/hooks/useSupabaseMutations.ts` — Nova mutation `useUpdateCostStatus`**
- Mutation que faz `UPDATE costs SET status = $newStatus WHERE id = $costId`
- Optimistic update no cache `['costs']`
- Invalidação de queries após sucesso

**2. `src/pages/internal/InternalCosts.tsx` — Dropdown de status inline**
- Importar `Select` + `useUpdateCostStatus`
- Substituir o `<StatusBadge>` estático por um `<Select>` estilizado com as 3 opções: Pendente, Aprovado, Pago
- Ao trocar, chamar `mutate({ costId, status })`
- Aplicar tanto na versão desktop (tabela) quanto mobile (cards)

**3. `src/pages/internal/InternalProjectDetail.tsx` — Mesmo padrão na aba de custos do detalhe do projeto**
- Verificar se a aba de custos do detalhe do projeto também exibe status — se sim, aplicar o mesmo dropdown

### Arquivos
- `src/hooks/useSupabaseMutations.ts`
- `src/pages/internal/InternalCosts.tsx`
- `src/pages/internal/InternalProjectDetail.tsx`

