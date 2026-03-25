

## Restringir chat apenas a usuários internos

### Problema
O diálogo "Nova Conversa" busca **todos os perfis** (`profiles`) exceto o usuário atual, incluindo clientes. O chat deve ser exclusivo para membros internos da empresa.

### Solução
Filtrar a query no `NewConversationDialog.tsx` para retornar apenas usuários que possuem o papel `internal` na tabela `user_roles`.

**Arquivo:** `src/components/chat/NewConversationDialog.tsx`

Substituir a query atual:
```typescript
const { data } = await supabase
  .from('profiles')
  .select('id, full_name, title, avatar_url')
  .neq('id', currentUserId)
  .order('full_name');
```

Por uma query que faz join com `user_roles` para filtrar apenas internos:
```typescript
const { data: roleData } = await supabase
  .from('user_roles')
  .select('user_id')
  .eq('role', 'internal');

const internalIds = (roleData || [])
  .map(r => r.user_id)
  .filter(id => id !== currentUserId);

const { data } = await supabase
  .from('profiles')
  .select('id, full_name, title, avatar_url')
  .in('id', internalIds)
  .order('full_name');
```

Isso garante que apenas membros da equipe interna apareçam na lista de contatos do chat. Clientes ficam completamente invisíveis.

