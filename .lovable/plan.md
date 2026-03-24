

## Redesign da Lista de Conversas — Estilo Referência (Light Theme)

### O que muda

A lista de conversas atual usa fundo navy escuro (`#0c1631` / `#060d1f`). A referência mostra um design completamente diferente: fundo branco/claro, tabs "Todas" / "Não lidas" com underline azul, search bar clean, seções "FIXADOS 📌" e "CONVERSAS", items com dot azul de unread ao lado do nome, checkmarks azuis de leitura, e background sutil no item ativo.

### Mudanças visuais

**Container**: `background: #ffffff` (light) em vez de navy escuro. Borda direita `1px solid #e5e7eb`.

**Filtros → Tabs**: Substituir pills por duas tabs "Todas" / "Não lidas (N)" com underline azul (`#3b82f6`) no ativo, texto preto/cinza. Remover filtros "Grupos", "Direto", "Fixados" — usar agrupamento por seção como na referência.

**Search**: Fundo `#f3f4f6`, borda `1px solid #e5e7eb`, placeholder "Busque aqui", ícone cinza. Cantos arredondados `rounded-full`.

**Seções**: "FIXADOS" com ícone 📌 e "CONVERSAS" como headers uppercase cinza com separador sutil.

**Item de conversa**:
- Fundo branco, active: `#f0f4ff` com rounded-xl
- Avatar redondo com online dot verde (borda branca, não navy)
- Nome em preto bold, com dot azul (`#3b82f6`) ao lado quando tem unread
- Horário cinza claro à direita
- Preview em cinza médio, com checkmarks azuis duplos (`✓✓`) para mensagens lidas
- Sem badge numérico vermelho — usar dot azul como na referência
- Sem borda lateral laranja no ativo

**Remover**: User status row no topo, botão "Nova conversa" (ou mover para outro lugar), toda a paleta dark/navy.

### Arquivos
- `src/components/chat/ConversationList.tsx` — redesign completo light theme
- `src/components/chat/ConversationItem.tsx` — redesign item com dot azul, checkmarks, fundo branco
- `src/components/chat/ChatLayout.tsx` — atualizar `ConversationListMock` e `ConvItem` para seguir o mesmo padrão light

### Nota
O painel de conversas muda para light, mas o resto do chat (área de mensagens, input) permanece como está. A sidebar de navegação continua navy — apenas a lista de conversas fica branca como na referência.

