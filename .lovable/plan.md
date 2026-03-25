

## Correções de UX e Redesign de Cores do Chat

### Problemas Identificados

1. **Espaçamento quebrado**: A coluna esquerda e área de mensagens têm gaps inconsistentes, a conversation list não tem o prefixo "Você:" em DMs (removido no redesign anterior)
2. **Detalhes "estilo WhatsApp"**: Reação emoji flutuando solta (image-17), preview da conversa sem "Você:" para saber quem mandou a última msg
3. **Cores dos balões**: Atualmente preto (#1c1c1e) para enviadas e branco (#ffffff) para recebidas. Usuário quer as cores da empresa: **Azul Navy (#0f1f3d)** para enviadas e **Laranja KL (#e8472a)** para recebidas

---

### Mudanças

#### 1. Cores dos Balões — `MessageBubble.tsx`

| Elemento | Antes | Depois |
|---|---|---|
| Bolha enviada (bg) | `#1c1c1e` (preto) | `#122044` (navy KL) |
| Bolha enviada (text) | `#ffffff` | `#ffffff` (mantém) |
| Bolha enviada (shadow) | `rgba(0,0,0,0.15)` | `rgba(18,32,68,0.25)` |
| Bolha recebida (bg) | `#ffffff` (branco) | `#e8472a` (laranja KL) |
| Bolha recebida (text) | `#0d0d0f` | `#ffffff` |
| Bolha recebida (shadow) | `rgba(0,0,0,0.08)` | `rgba(232,71,42,0.2)` |
| Sender name (recebida) | `#0d0d0f` | `rgba(255,255,255,0.85)` |
| Timestamp (recebida) | `#aeaeb2` | `rgba(255,255,255,0.55)` |
| Reply bg (recebida) | `#f5f5f7` | `rgba(255,255,255,0.15)` |
| File card bg (recebida) | `#f5f5f7` | `rgba(255,255,255,0.15)` |
| Audio: btn bg (recebida) | `#1c1c1e` | `rgba(255,255,255,0.2)` |
| Audio: unfilled bars (recebida) | `#d1d1d6` | `rgba(255,255,255,0.3)` |
| Audio: filled bars (recebida) | `#1c1c1e` | `#ffffff` |

Aplicar mesma lógica nos mock bubbles do `ChatLayout.tsx`.

#### 2. Espaçamento e Detalhes WhatsApp — `ConversationItem.tsx`

- Restaurar prefixo **"Você: "** em DMs quando a última mensagem é do usuário atual
- O espaçamento do item de conversa está ok pelo código, mas o `margin: '0 6px 2px'` pode causar cortes visuais — ajustar para `2px 6px`

#### 3. Espaçamento da Área de Mensagens — `ChatArea.tsx`

- Garantir que a `ScrollArea` com `background: '#f0f0f2'` preencha todo o espaço disponível
- Ajustar padding interno dos messages de `px-[18px] py-4` para melhor respiro

#### 4. Reações — `MessageBubble.tsx`

- A reação (image-17) tem `margin-top: -6px` que pode causar overlap estranho — ajustar para `-4px` e garantir que o pill de reação não flutue solto demais

#### 5. Empty State — `ChatEmptyState.tsx`

- Atualizar cores do empty state `#f0f2f5` → `#f0f0f2` para consistência

#### 6. ChatLayout.tsx (Mock)

- Aplicar mesmas cores navy/laranja nos mock bubbles
- Restaurar "Você:" prefix no mock ConvItem

### Arquivos Modificados
- `src/components/chat/MessageBubble.tsx` — cores navy/laranja, reações spacing
- `src/components/chat/ConversationItem.tsx` — restaurar "Você:" prefix, spacing fix
- `src/components/chat/ChatArea.tsx` — minor spacing adjustments
- `src/components/chat/ChatLayout.tsx` — cores navy/laranja nos mocks, "Você:" prefix
- `src/components/chat/ChatEmptyState.tsx` — cor de fundo consistente

