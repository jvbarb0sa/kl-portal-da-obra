

## Corrigir Barra Lateral do Chat

### Problema
O container pai em `InternalChat.tsx` define `w-[288px]`, mas o `ConversationList` define internamente `md:w-[300px]`. Isso causa overflow — a lista extrapola o container e quebra o layout.

### Correções

**1. `ConversationList.tsx` (linha 41)**
- Remover `md:w-[300px]` do componente. Ele já está dentro de um container com largura fixa — deve apenas preencher 100% do pai.
- Antes: `className="w-full md:w-[300px] flex flex-col h-full"`
- Depois: `className="w-full flex flex-col h-full"`

**2. `InternalChat.tsx` (linha 269)**
- Padronizar a largura do container para `w-[300px]` (consistente com o mock do `ChatLayout.tsx`).
- Antes: `className="w-[288px] flex-shrink-0 h-full"`
- Depois: `className="w-[300px] flex-shrink-0 h-full"`

**3. `ConversationItem.tsx` (linha 76)**
- Ajustar margin para evitar corte lateral: de `margin: '2px 6px'` para `margin: '1px 8px'` com `width: calc(100% - 16px)` implícito pelo margin, garantindo que o border-radius do item não seja cortado.

### Arquivos
- `src/components/chat/ConversationList.tsx`
- `src/pages/internal/InternalChat.tsx`
- `src/components/chat/ConversationItem.tsx`

