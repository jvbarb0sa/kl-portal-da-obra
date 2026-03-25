

## Melhorias do Chat Interno

Tres funcionalidades selecionadas para implementar no chat do painel interno.

---

### 1. Aba "Arquivos" funcional no painel lateral

O `ChatInfoPanel` atualmente mostra "Nenhum arquivo compartilhado". Vamos buscar todas as mensagens com arquivos da conversa ativa e listá-las.

**Arquivo:** `src/components/chat/ChatInfoPanel.tsx`
- Receber `conversationId` como prop
- Na aba "Arquivos", fazer query em `messages` filtrando por `conversation_id` e `type in ('image', 'pdf', 'file')`, ordenando por `created_at desc`
- Renderizar grid de thumbnails para imagens e lista de arquivos para PDFs/docs com nome, tamanho, data e botão de download
- Agrupar por mês (ex: "Março 2026", "Fevereiro 2026")

**Arquivo:** `src/components/chat/ChatArea.tsx` e `src/pages/internal/InternalChat.tsx`
- Passar `conversationId` para o `ChatInfoPanel`

---

### 2. Busca funcional nas mensagens

A barra de busca existe no `ChatArea` mas não filtra nada.

**Arquivo:** `src/components/chat/ChatArea.tsx`
- Quando `searchQuery` não está vazio, filtrar `messages` pelo conteúdo (case-insensitive)
- Destacar (highlight) o texto correspondente nas bolhas filtradas via um wrapper `<mark>`
- Mostrar contador de resultados na barra de busca (ex: "3 resultados")
- Adicionar navegação entre resultados (setas cima/baixo) com scroll automático para a mensagem

**Arquivo:** `src/components/chat/MessageBubble.tsx`
- Aceitar prop opcional `highlightQuery` para destacar trechos do texto

---

### 3. Editar e apagar mensagens

A tabela `messages` já tem `deleted_at`, `updated_at` e RLS permitindo que autores atualizem e deletem suas mensagens.

**Arquivo:** `src/components/chat/MessageBubble.tsx`
- No hover toolbar (botão `...`), abrir dropdown com opções:
  - "Editar" (apenas para mensagens do próprio usuário, tipo `text`)
  - "Apagar" (para mensagens do próprio usuário)
- Modo edição: substituir a bolha por um input inline com o texto atual, botões "Salvar" e "Cancelar"
- Mensagens editadas exibem "(editado)" ao lado do horário
- Mensagens apagadas: soft-delete via `deleted_at = now()` (já filtradas pela query existente com `.is('deleted_at', null)`)

**Arquivo:** `src/components/chat/ChatArea.tsx`
- Adicionar handlers `handleEdit` e `handleDelete`:
  - `handleEdit`: `supabase.from('messages').update({ content, updated_at: now() }).eq('id', msgId)`
  - `handleDelete`: `supabase.from('messages').update({ deleted_at: now() }).eq('id', msgId)` seguido de refetch
- Passar os handlers como props para `MessageBubble`
- Adicionar dialog de confirmação para exclusão

---

### Resumo de arquivos alterados

| Arquivo | Mudança |
|---------|---------|
| `ChatInfoPanel.tsx` | Aba arquivos funcional com query real |
| `ChatArea.tsx` | Busca com filtro/highlight, handlers de editar/apagar |
| `MessageBubble.tsx` | Highlight de busca, menu editar/apagar, modo edição inline |
| `InternalChat.tsx` | Passar conversationId ao info panel |

Nenhuma migração de banco necessária — as colunas `deleted_at`, `updated_at` e as policies de UPDATE/DELETE já existem.

