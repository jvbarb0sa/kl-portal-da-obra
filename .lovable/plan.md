

## Plano: Redesign do indicador de item ativo na sidebar

**Problema**: O ícone laranja sobre fundo navy escuro tem contraste ruim e parece genérico.

**Nova abordagem — "Pill luminosa"**: Em vez de colorir o ícone, o item ativo recebe uma barra vertical fina e luminosa à esquerda (accent glow) + fundo com gradiente sutil. Os ícones mantêm a cor branca sempre.

### Design do estado ativo:
- Barra lateral esquerda: `3px`, `border-radius: 2px`, cor `#e8472a`, com `box-shadow: 0 0 8px rgba(232,71,42,0.4)` (glow sutil)
- Fundo: gradiente horizontal `rgba(232,71,42,0.12)` → `transparent` (fade da esquerda para direita)
- Texto: `#ffffff`, `font-weight: 600`
- Ícone: `#ffffff` (NÃO mais laranja — fica branco puro como os demais)
- `border-radius: 8px` no item

### Design dos estados normais (sem mudança):
- Texto `rgba(255,255,255,0.7)`, hover `0.9`
- Ícone herda cor do texto

### Arquivos alterados:
1. **`src/layouts/InternalLayout.tsx`** — Refatorar o `NavLink` ativo: remover `color: #e8472a` do ícone, aplicar pseudo-element ou wrapper com a barra + gradiente
2. **`src/layouts/ClientLayout.tsx`** — Mesma mudança

### Implementação técnica:
Usar um `div` wrapper relativo com `::before` pseudo-element para a barra, ou inline styles com `borderLeft` + `background: linear-gradient(...)`. A barra fica posicionada absolute à esquerda do item.

