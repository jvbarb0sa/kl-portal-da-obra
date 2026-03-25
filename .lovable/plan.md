

## Plano: Seletor de participantes na criação de chamadas + notificação

### Problema
Os diálogos de criação de chamada (interno e cliente) não permitem selecionar participantes. O campo `attendees` é salvo como array vazio. Os participantes selecionados devem receber uma notificação no painel deles.

### Alterações

**1. `src/hooks/useSupabaseMutations.ts` — useAddCall**
- Expandir o tipo de input para aceitar `attendees?: string[]`
- Salvar os attendees no insert do banco (já existe a coluna `attendees text[]` na tabela `calls`)
- Incluir attendees no optimistic update

**2. `src/pages/internal/InternalProjectDetail.tsx` — CallsTab**
- Adicionar estado `selectedAttendees: string[]`
- Renderizar um seletor multi-select com membros da equipe (`getTeamMembers()`) e clientes do projeto
- Passar `attendees` ao `addCallMutation.mutate()`

**3. `src/pages/client/ClientCalls.tsx`**
- Mesmo padrão: adicionar seletor de participantes no dialog de criação
- Listar membros da equipe vinculados ao projeto (leaders das stages) e outros usuários do cliente

**4. `src/pages/client/ClientProjectDetail.tsx`**
- Se houver dialog de chamada aqui, adicionar o mesmo seletor

**5. Notificação direcionada aos participantes**
- O sistema de notificações já escuta `INSERT` na tabela `calls` via Realtime e dispara notificação para todos os usuários logados
- Para tornar a notificação direcionada: na `NotificationDropdown`, ao receber o evento de `calls`, verificar se o `auth.uid()` está no array `attendees` da chamada criada. Se estiver, exibir notificação com texto personalizado: "Você foi adicionado à chamada: {título}"
- Se o usuário não for participante e não for o criador, não exibir a notificação

### Componente de seleção de participantes
- Usar checkboxes com lista de nomes (equipe + contatos do cliente do projeto)
- Dados da equipe vêm de `getTeamMembers()`, já carregados no store
- Estilo: lista compacta com avatares/iniciais e checkbox, dentro do dialog existente

### Escopo
- 4 arquivos editados (useSupabaseMutations, InternalProjectDetail, ClientCalls, ClientProjectDetail)
- 1 arquivo ajustado (NotificationDropdown — filtrar notificação por participante)
- Nenhuma migração de banco necessária (coluna `attendees` já existe)

