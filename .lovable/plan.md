

## Correção: Criar Equipe e Etapas do Projeto

### Problemas Identificados

1. **Equipe (InternalTeam.tsx)**: O `addTeamMember` usa apenas o store local em memória (`teamStore.ts`), gerando IDs como `'tm' + Date.now()`. Nunca persiste no banco de dados (`team_members` table). Os membros desaparecem ao recarregar a página.

2. **Etapas (InternalProjectDetail.tsx)**: A criação de etapas depende de selecionar um "Responsável" do `getTeamMembers()`. Se a equipe está vazia (porque não persistiu), o dropdown fica vazio e não dá para criar etapa. Além disso, o `leader_id` salvo no banco pode ter formato incompatível (IDs locais `tm...` vs UUIDs do banco).

### Mudanças

#### 1. `src/hooks/useSupabaseMutations.ts` — Adicionar `useAddTeamMember`
- Nova mutation que insere no banco via `supabase.from('team_members').insert(...)`, gerando UUID com `crypto.randomUUID()`
- Invalida query `['team_members']` no sucesso
- Toast de sucesso/erro

#### 2. `src/pages/internal/InternalTeam.tsx` — Usar mutation real
- Trocar `addTeamMember` (store local) por `useAddTeamMember` (Supabase)
- Manter o mesmo formulário e UX

#### 3. `src/stores/teamStore.ts` — Manter `addTeamMember` local como fallback mas garantir hydrate funciona
- Sem mudanças necessárias — o hydrate já funciona, o problema é que o insert nunca chega ao banco

### Arquivos modificados
- `src/hooks/useSupabaseMutations.ts` — nova mutation `useAddTeamMember`
- `src/pages/internal/InternalTeam.tsx` — usar a mutation real em vez do store local

