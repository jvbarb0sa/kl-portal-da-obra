

## Diagnóstico

O fluxo atual de envio de mensagem é:

1. `sendTextMessage` faz INSERT no banco
2. Aguarda o Realtime detectar o INSERT
3. Realtime dispara `fetchMessages()` que re-busca TODAS as mensagens + perfis + read receipts

Isso causa 500ms-2s de delay entre clicar "enviar" e ver a mensagem na tela. Sem nenhum feedback imediato.

## Solução: Optimistic Update

Adicionar a mensagem localmente no estado ANTES da resposta do banco, com status visual de "enviando". Quando o Realtime confirma, a mensagem real substitui a otimista.

### Mudanças

**1. `useChatMessages` — Expor setter + optimistic append (`useChatData.ts`)**
- Expor `setMessages` ou uma função `addOptimisticMessage(msg)` que insere a mensagem no array local imediatamente
- A mensagem otimista terá um `id` temporário (prefixo `temp-`) para identificação
- Quando o Realtime dispara `fetchMessages`, as mensagens reais do banco substituem as temporárias naturalmente

**2. `InternalChat.tsx` — Optimistic send no `handleSendMessage`**
- Antes do `await sendTextMessage(...)`, chamar `addOptimisticMessage` com os dados locais (content, senderId, senderName, timestamp = agora)
- Isso faz a mensagem aparecer instantaneamente na tela
- Se o INSERT falhar, remover a mensagem otimista e mostrar o toast de erro

**3. Mesmo padrão para `handleSendFile` e `handleSendAudio`**
- Inserir placeholder otimista com tipo correto (image/file/audio) antes do upload
- Substituir quando Realtime confirma

### Fluxo Resultante

```text
Usuário clica enviar
      ↓
Mensagem aparece INSTANTANEAMENTE (id temp-, estado local)
      ↓
INSERT no banco (async, background)
      ↓
Realtime detecta → fetchMessages → substitui temp por real
```

### Arquivos Alterados
- `src/hooks/useChatData.ts` — adicionar `addOptimisticMessage` no hook `useChatMessages`
- `src/pages/internal/InternalChat.tsx` — usar optimistic update nos handlers de envio

