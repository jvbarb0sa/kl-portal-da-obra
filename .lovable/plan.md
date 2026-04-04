

## Plano: Corrigir hover do accordion da Timeline

O hover atual usa `hover:bg-muted/40` que se confunde com o fundo do card. Trocar para um hover mais sutil com leve destaque de borda ou opacidade invertida.

### Mudancas

**1. `src/pages/internal/InternalProjectDetail.tsx` (linha 147)**
- Trocar `hover:bg-muted/40` por `hover:bg-accent/60` para um contraste visivel contra o `bg-card`

**2. `src/pages/client/ClientProjectDetail.tsx` (linha 265)**
- Mesma mudanca para manter consistencia

