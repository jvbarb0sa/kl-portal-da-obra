

## Dark Mode para o Chat

### Problema
Todos os componentes do chat usam cores **hardcoded** em inline styles (`#0d0d0f`, `#ffffff`, `#f5f5f7`, etc.), ignorando completamente os tokens CSS do projeto. No dark mode, o chat permanece branco.

### Estratégia
Substituir inline styles com hex fixos por referências aos CSS variables do projeto (`hsl(var(--foreground))`, `hsl(var(--card))`, etc.), seguindo o mesmo padrão usado no resto do app.

### Mapeamento de cores

| Hardcoded | Token CSS |
|---|---|
| `#0d0d0f`, `#1a1a1a` | `hsl(var(--foreground))` |
| `#ffffff` (bg) | `hsl(var(--card))` |
| `#f0f0f2` (msg area) | `hsl(var(--background))` |
| `#f5f5f7`, `#f3f4f6` (hover/muted) | `hsl(var(--muted))` |
| `#e8e8ec`, `#e5e7eb` (borders) | `hsl(var(--border))` |
| `#6e6e73`, `#6b7280` (secondary text) | `hsl(var(--muted-foreground))` |
| `#aeaeb2`, `#9ca3af`, `#d1d5db` (tertiary) | CSS variable com opacidade |
| `rgba(255,255,255,0.85)` (glass headers) | `hsl(var(--card) / 0.85)` |
| `rgba(0,0,0,0.07)` (system msgs) | `hsl(var(--foreground) / 0.07)` |
| Online indicator dot border `#ffffff` | `hsl(var(--card))` |

### Arquivos (10 ficheiros)

1. **`ConversationList.tsx`** — Sidebar bg, header, filters, search input
2. **`ConversationItem.tsx`** — Item bg, text, unread badge, online dot border
3. **`ChatArea.tsx`** — Header glass, search bar, pinned panel, messages bg, scroll btn, typing indicator
4. **`ChatLayout.tsx`** — Mock components (mesmas mudanças dos reais, headers mobile/desktop, ConvItem mock, ChatArea mock, InfoPanel mock)
5. **`MessageBubble.tsx`** — System msg pill, sender name, emoji timestamps, pinned banner, hover toolbar, lightbox
6. **`ChatInfoPanel.tsx`** — Panel bg, tabs, member list, file list, action buttons
7. **`ChatEmptyState.tsx`** — Backgrounds e text colors
8. **`DateSeparator.tsx`** — Pill bg e text
9. **`ReplyPreview.tsx`** — Background e text colors
10. **`ChatInput.tsx`** — Já usa Tailwind classes (mínimas mudanças)

### Notas
- As bolhas Navy (`#122044`) e Orange (`#e8472a`) **mantêm suas cores** — são identidade visual, não tema.
- Apenas superfícies, textos, bordas e backgrounds de UI são convertidos para tokens.
- Onde houver `onMouseEnter/Leave` com hex fixo, converter para tokens também.

