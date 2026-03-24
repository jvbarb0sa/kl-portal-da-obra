

## Correção End-to-End do Chat

### Bugs Identificados

**1. Nenhum feedback de erro ao enviar mensagens**
`sendTextMessage`, `sendFileMessage`, e `handleSendAudio` não tratam erros. Se o insert falha (RLS, rede), a mensagem simplesmente desaparece sem aviso.

**2. Casts `as any` em todas as operações de banco**
Há ~8 usos de `as any` em inserts/updates (`type: 'text' as any`, `{ is_pinned: !msg.isPinned } as any`, `reply_to_id` spread com cast). O schema do banco JÁ suporta esses campos nativamente — os casts mascaram erros de tipo e podem causar falhas silenciosas.

**3. Canal realtime de reações recriado a cada render**
Em `ChatArea.tsx`, o effect que escuta `message_reactions` depende de `messages` (que muda toda vez que mensagens são carregadas), causando subscribe/unsubscribe em loop infinito.

**4. Performance: N+1 queries no fetchConversations**
Para cada conversa, o hook faz: 1 query de last message + 1 query de unread count + N queries de profile. Com 10 conversas e 3 membros cada, são ~40 queries sequenciais. Cada nova mensagem via realtime dispara tudo de novo.

**5. RLS policy bugada em conversation_members INSERT**
A policy usa `cm.conversation_id = cm.conversation_id` (auto-referência, sempre true) em vez de comparar com o novo registro. Isso é um bug de segurança mas não bloqueia funcionalidade para usuários `internal`.

**6. Envio de áudio não trata erros adequadamente**
Em `InternalChat.tsx`, o upload de áudio faz upload + insert separados sem transação. Se o insert falha após upload, o arquivo fica órfão.

### Correções

#### `src/hooks/useChatData.ts`
- Remover todos os `as any` em inserts (messages, conversations, conversation_members). Usar tipagem correta do schema.
- Adicionar `try/catch` e retorno de `{ error }` em `sendTextMessage` e `sendFileMessage` para que os chamadores possam mostrar toast.
- Otimizar `fetchConversations`: buscar last messages e unread counts em batch em vez de N+1 queries individuais.
- Memoizar melhor o `fetchProfile` para evitar chamadas duplicadas.

#### `src/components/chat/ChatArea.tsx`
- Extrair `message IDs` em um ref estável para o effect de realtime de reações, evitando recriação do canal a cada render.
- Remover `as any` do `handlePin` — usar tipagem correta do `messages.update`.

#### `src/pages/internal/InternalChat.tsx`
- Adicionar toast de erro nos callbacks `handleSendMessage`, `handleSendFile`, `handleSendAudio`.
- Remover `as any` do insert de áudio.

#### Migration SQL
- Corrigir a RLS policy de INSERT em `conversation_members` para usar `NEW.conversation_id` em vez da auto-referência.

### Arquivos modificados
- `src/hooks/useChatData.ts` — tipos, error handling, otimização de queries
- `src/components/chat/ChatArea.tsx` — fix realtime reactions, remove `as any`
- `src/pages/internal/InternalChat.tsx` — error handling no áudio, remove `as any`
- Migration SQL — fix RLS policy de `conversation_members`

