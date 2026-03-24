

## Refinamento: Sidebar Dark Mode + Bolhas de Mensagem

### Problemas identificados

**Sidebar (dark mode)**
- Texto de preview das conversas com opacidade 0.35 — praticamente invisivel
- Timestamp com opacidade 0.3 — ilegivel
- Labels de secao ("DIRETO", "GRUPOS DE OBRA") com opacidade 0.2 — somem no fundo
- Status dot com `borderColor: '#0c1528'` hardcoded — nao segue a hierarquia de camadas do dark mode
- Filtros inativos com opacidade 0.4 e borda 0.1 — quase invisiveis

**Bolhas de mensagem (cara de IA)**
- Gradiente `linear-gradient(145deg, #1a2b5e, #243d7a)` nas bolhas enviadas — desnecessario, nenhum app serio faz gradiente em bolha
- `boxShadow` pesado nas bolhas — apps reais (iMessage, Telegram, WhatsApp) usam sombra zero ou quase zero
- `borderRadius: '16px 2px 16px 16px'` — o canto de 2px tentando imitar "cauda" e forçado
- Bolha recebida branca com `boxShadow` e borda inset — ruido visual

### Correcoes

**`ConversationItem.tsx`**
- Preview text: opacidade 0.35 → 0.55
- Timestamp: opacidade 0.3 → 0.45
- Status dot border: usar `#060d1f` (cor do sidebar bg)

**`ConversationList.tsx`**
- Labels de secao: opacidade 0.2 → 0.35
- Filtros inativos: cor 0.4 → 0.55, borda 0.1 → 0.15

**`MessageBubble.tsx`**
- Bolha enviada: cor solida `#1a2b5e` em vez de gradiente, shadow reduzido para `0 1px 2px rgba(0,0,0,0.08)`, border-radius uniforme `18px` com canto menor `4px` (mais natural)
- Bolha recebida: background `#f0f2f5` em vez de branco puro, remover box-shadow e borda inset — flat como Telegram/iMessage
- Hover toolbar: shadow mais sutil

### Arquivos
- `src/components/chat/ConversationItem.tsx`
- `src/components/chat/ConversationList.tsx`
- `src/components/chat/MessageBubble.tsx`

