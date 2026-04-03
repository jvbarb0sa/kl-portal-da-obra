

## Notificações em Tempo Real para Mensagens de Chat

### Situação Atual
O sistema **já possui** notificações realtime robustas para: updates, documents, calls, costs, checklist items e approvals — tudo via Supabase Realtime no `NotificationDropdown.tsx`. O `useRealtimeSync` também invalida caches do React Query para 9 tabelas.

O que **falta**: notificações para **mensagens de chat** (tabela `messages`) e **mudanças de status de projeto** (UPDATE em `projects`).

### Plano

#### 1. Adicionar listener de mensagens no NotificationDropdown
- Escutar `INSERT` na tabela `messages`
- Ignorar mensagens do próprio usuário (`sender_id !== currentUserId`)
- Buscar o nome da conversa para exibir na notificação
- Tocar som de notificação para mensagens novas
- Tipo: `'message'` (novo tipo a adicionar no store)

#### 2. Adicionar listener de mudança de status de projeto
- Escutar `UPDATE` na tabela `projects`
- Detectar mudança no campo `status` comparando `old` vs `new`
- Gerar notificação: "Projeto X alterado para [status]"
- Tipo: `'stage'` (reutilizar tipo existente)

#### 3. Atualizar notificationStore
- Adicionar `'message'` ao union type de `Notification.type`

#### 4. Atualizar ícone/cor no NotificationDropdown
- Adicionar entrada `message` nos mapas `typeIcon` e `typeColor`
- Deep link: clicar na notificação de mensagem navega para `/internal/chat`

#### 5. Adicionar `messages` ao useRealtimeSync
- Escutar `INSERT/UPDATE/DELETE` em `messages` para invalidar cache de chat

### Arquivos Alterados
1. **`src/stores/notificationStore.ts`** — adicionar `'message'` ao type union
2. **`src/components/NotificationDropdown.tsx`** — adicionar listeners para `messages` e `projects` UPDATE, ícone/cor para message, deep link para chat
3. **`src/hooks/useRealtimeSync.ts`** — adicionar `messages` e `project_photos` ao canal de sync

