

## Sweep: Hardcoded Hex Colors Breaking Dark Mode

### Methodology
Searched all `.tsx` files under `src/` for hardcoded hex backgrounds, borders, and text colors. Filtered out brand colors on colored surfaces (gradients, buttons with white text) which work in both modes.

### Problematic Components Found

**1. `src/components/chat/NewConversationDialog.tsx`** — Entire dialog is hardcoded light mode
- `background: '#ffffff'` → use `hsl(var(--card))`
- `border: '#e2e8f0'` / `'#f0f2f5'` → use `hsl(var(--border))`
- `background: '#f7f9fc'` / `hover:bg-[#f7f9fc]` → use `hsl(var(--muted))`
- `color: '#0a0f1e'` → use `hsl(var(--foreground))`
- `color: '#718096'` / `'#a0aec0'` → use `hsl(var(--muted-foreground))`
- `color: '#1e2a3a'` → use `hsl(var(--foreground))`
- `hover:bg-[#f0f2f5]` → `hover:bg-muted`

**2. `src/components/chat/ChatArea.tsx`** — Pinned messages panel
- `background: 'rgba(255,248,237,0.9)'` → `rgba(255,159,10,0.08)` (works both modes)
- `borderBottom: '1px solid #fde68a'` → `1px solid rgba(255,159,10,0.25)`

**3. `src/components/chat/ChatInfoPanel.tsx`** — Pinned message cards
- `background: 'rgba(255,251,235,0.8)'` → `rgba(255,159,10,0.08)`
- `border: '1px solid #fde68a'` → `1px solid rgba(255,159,10,0.2)`

**4. `src/components/chat/EmojiPicker.tsx`** — Popover background
- `background: '#ffffff'` → use CSS variable `hsl(var(--card))`
- `hover:bg-[#f0f2f5]` → `hover:bg-muted`

### Not Touched (safe)
- Brand colors on colored surfaces (`#e8472a`, `#122044`, `#0f1f3d` as backgrounds with white text)
- Functional accent colors used as text/dots (`#10b981`, `#34c759`, `#ff9f0a`, `#ef4444`, `#f59e0b`)
- `#fde68a` search highlight in MessageBubble (yellow on selected text — acceptable)
- `#007aff` save button in MessageBubble (blue button with white text)
- PageHero gradients, DashboardHero gradients
- Chat bubble backgrounds (Navy/Orange with white text — intentional design)

### Files to edit: 4

