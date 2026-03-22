

## Plano: Remover Chat do Portal do Cliente

O chat será exclusivo do portal interno por enquanto. Remover todas as referências no lado do cliente.

**Alterações:**

1. **`src/layouts/ClientLayout.tsx`**
   - Remover item "Chat" do `baseNavItems`
   - Remover import de `MessageCircle` e `useChatUnreadCount`
   - Remover lógica de badge/unread do `SidebarContentInner`

2. **`src/App.tsx`**
   - Remover rotas `/client/chat` e `/client/chat/:conversationId`
   - Remover import de `ClientChat`

3. **`src/pages/client/ClientChat.tsx`**
   - Deletar o arquivo (não será mais usado)

