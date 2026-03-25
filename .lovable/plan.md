

## Ajustar contraste do chat no Light Mode para o padrão do sistema

### Problema
O chat inteiro usa `bg-card` (branco puro `#ffffff`) nas superfícies laterais (lista de conversas, painel de info), criando um visual "gritante" comparado ao resto do sistema que usa `bg-background` (off-white azulado `hsl(214 20% 97%)`).

### Solução
Alinhar as superfícies do chat com os design tokens do sistema: usar `bg-background` como base e reservar `bg-card` apenas para elementos elevados (cards, input container, bolhas recebidas).

### Mudanças

**1. `src/components/chat/ConversationList.tsx`**
- Sidebar: trocar `bg-card` por `bg-background`
- Input de busca já usa `bg-muted`, mantém

**2. `src/components/chat/ChatArea.tsx`**
- Header: manter frosted glass mas referenciar `background` ao invés de `card`
- Área de mensagens: já usa `bg-background`, ok
- Search bar e typing indicator: ajustar de `card` para `background`

**3. `src/components/chat/ChatInfoPanel.tsx`**
- Painel lateral: trocar `bg-card` de `background`

**4. `src/components/chat/ChatInput.tsx`**
- Container do input: manter `bg-card` com borda (é um card elevado, está correto)

**5. `src/pages/internal/InternalChat.tsx`**
- Header mobile do chat: trocar `bg-white` hardcoded por `bg-background`

### Resultado
Todas as superfícies do chat seguem a mesma hierarquia visual do sistema (fundo off-white → cards brancos elevados), eliminando o contraste excessivo no light mode sem afetar o dark mode.

