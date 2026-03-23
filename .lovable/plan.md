

## Plano: Elevar a "Pill luminosa" de 9.5 para 10/10

**Melhorias refinadas sobre o design atual:**

### 1. Glow duplo na barra vertical
- Aumentar a barra de `3px` para `3.5px`
- Adicionar glow em duas camadas: `0 0 8px rgba(232,71,42,0.5), 0 0 20px rgba(232,71,42,0.15)` — cria uma aura mais rica e profunda sem ficar exagerada

### 2. Gradiente de fundo mais elaborado
- Trocar o gradiente linear simples por um com dois stops: `linear-gradient(90deg, rgba(232,71,42,0.14) 0%, rgba(232,71,42,0.04) 60%, transparent 100%)` — fade mais longo e orgânico

### 3. Transição suave ao trocar de rota
- Adicionar `transition: all 200ms ease` nos estilos do NavLink para que o background e a cor façam fade in/out ao navegar entre itens
- A barra vertical também ganha transição de opacidade

### 4. Ícone com leve brilho extra no ativo
- Aplicar `filter: drop-shadow(0 0 3px rgba(255,255,255,0.25))` no ícone ativo — dá um glow branco sutil que destaca sem colorir

### 5. Letter-spacing micro no texto ativo
- Adicionar `letterSpacing: '0.01em'` no item ativo para dar micro-respiro tipográfico premium

### Arquivos alterados:
- `src/layouts/InternalLayout.tsx` — NavLink dos itens de navegação
- `src/layouts/ClientLayout.tsx` — Mesma mudança espelhada

Nenhuma mudança estrutural, apenas refinamento visual.

