

# Plano: Módulo de Chat Interno — Estilo WhatsApp Business

## Visão Geral

Criar um módulo de chat em tempo real integrado ao portal existente, acessível via sidebar em `/internal/chat` e `/client/chat`. Usa Supabase Realtime para mensagens instantâneas e Storage para arquivos.

## Escopo — Fase 1 (Mock/UI First)

Dado o tamanho deste módulo, vou implementar em **fase 1 com dados mock** para validação visual e de UX, seguido de **fase 2 com backend real**. Isso permite iterar rapidamente no layout.

---

## 1. Database (Migração SQL)

Criar 4 tabelas:

- **`conversations`** — id, type (channel/group/direct), name, icon, created_by, created_at, is_pinned
- **`conversation_members`** — conversation_id, user_id, role (admin/member), joined_at, muted_until, last_read_at
- **`messages`** — id, conversation_id, sender_id, type (text/image/pdf/file/system), content, file_url, file_name, file_size, created_at, updated_at, deleted_at
- **`message_reads`** — message_id, user_id, read_at (para status ✓✓ azul)

RLS policies:
- Usuários só leem/escrevem em conversas onde são membros
- `internal` com role admin pode ler TODAS as conversas (monitoramento)
- Realtime habilitado em `messages` e `conversation_members`

## 2. Storage

- Bucket **`chat-files`** (privado) para uploads de imagens/documentos
- RLS: apenas membros da conversa podem fazer upload/download

## 3. Rotas e Navegação

- Adicionar item **"Chat"** na sidebar interna (ícone `MessageCircle`, entre "Empresas" e "Configurações")
- Adicionar item **"Chat"** na sidebar cliente (entre "Chamadas" e "Configurações")
- Rotas: `/internal/chat` e `/internal/chat/:conversationId`
- Rotas: `/client/chat` e `/client/chat/:conversationId`
- Badge de não lidos na sidebar (laranja)

## 4. Componentes (Arquivos Novos)

```text
src/pages/internal/InternalChat.tsx     — wrapper da rota
src/pages/client/ClientChat.tsx         — wrapper da rota
src/components/chat/
  ├── ChatLayout.tsx                    — layout 3 colunas
  ├── ConversationList.tsx              — coluna 1 (280px)
  ├── ConversationItem.tsx              — item da lista
  ├── ChatArea.tsx                      — coluna 2 (flex-1)
  ├── MessageBubble.tsx                 — bolha de mensagem
  ├── ChatInput.tsx                     — input + upload
  ├── ChatInfoPanel.tsx                 — coluna 3 (260px, colapsável)
  ├── NewConversationDialog.tsx         — modal nova conversa
  ├── ChatEmptyState.tsx                — estados vazios
  ├── DateSeparator.tsx                 — separador "Hoje", "Ontem"
  ├── FilePreview.tsx                   — preview antes de enviar
  └── chatMockData.ts                   — dados de demonstração
```

## 5. Layout Visual

- **Coluna 1 (280px)**: header "Mensagens" + busca + filtros (pills) + lista com seções "Canal Geral / Grupos de Obra / Direto"
- **Coluna 2 (flex-1)**: header da conversa + scroll de mensagens + input fixo no rodapé
- **Coluna 3 (260px, colapsável)**: info do grupo/usuário, membros, arquivos compartilhados
- **Mobile**: coluna única com navegação entre lista → conversa → info

Cores conforme especificação:
- Bolhas enviadas: `#1a2b5e` (navy) + texto branco
- Bolhas recebidas: branco + borda `#e5e7eb`
- Badge não lidos: `#e8472a` (laranja/primary)
- Background: `#f0f2f5` (background do app)

## 6. Dados Mock

4 usuários, 3 conversas pré-populadas:
- Canal Geral com 3 mensagens de boas-vindas
- Grupo "Ed. Lotus Tower" com 5 mensagens incluindo imagem e PDF
- Conversa direta João ↔ Maria com 2 mensagens

## 7. Funcionalidades Incluídas na Fase 1

- Renderização de mensagens (text, image, pdf, file, system)
- Status de leitura (✓, ✓✓, ✓✓ azul)
- Separadores por data
- Busca na lista de conversas
- Filtros (Todos/Grupos/Direto/Não lidos)
- Painel info colapsável
- Responsivo mobile
- Indicador de digitação (visual)
- Contador de caracteres (900/1000)
- Preview de arquivo antes de enviar

## Fora do Escopo (Fase 2)

- Realtime com Supabase (envio/recebimento real)
- Upload real de arquivos
- Filtro de palavrão
- Monitoramento admin
- Exportar conversa em PDF
- Notificações toast cross-page
- Silenciar conversa

---

## Detalhes Técnicos

**Migração SQL** — 1 migration com as 4 tabelas + RLS + realtime  
**Arquivos modificados** — `App.tsx` (rotas), `InternalLayout.tsx` (nav item), `ClientLayout.tsx` (nav item), `MobileBottomNav.tsx` (sem alteração — chat não entra no bottom nav mobile, acessível via sidebar/sheet)  
**~15 arquivos novos** de componentes + 1 migration

