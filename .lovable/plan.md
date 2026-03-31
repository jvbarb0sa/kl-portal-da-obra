

## Remover gradientes das barras de progresso

Os gradientes navy-to-coral (`#0f1f3d → #e8472a`) e shimmer effects nas barras de progresso dão aparência artificial. Substituir por cores sólidas, limpas.

### Arquivos e alterações

**1. `src/components/ProjectCard.tsx`**
- Linha 37-44: trocar `progressFill` de gradientes (`from-X to-Y`) para cores sólidas (`bg-emerald-500`, `bg-amber-500`, `bg-red-500`, etc.)
- Linha 124: trocar `bg-gradient-to-r` para cor sólida via classe

**2. `src/components/client-dashboard/DashboardProjectSpotlight.tsx`**
- Linha 196: trocar `linear-gradient(90deg, #0f1f3d 0%, #e8472a 100%)` para cor sólida `hsl(var(--primary))` (azul navy)
- Linhas 202-211: remover shimmer animation overlay
- Linha 256: trocar gradiente do compact card para cor sólida

**3. `src/components/StageProgress.tsx`**
- Linhas 38, 49-51: remover lógica de `showGradient` e o `linear-gradient` inline style
- Em vez do gradiente, usar duas divs lado a lado (preenchida + vazia) ou simplesmente a cor sólida `bg-primary` com width proporcional dentro de um container `bg-muted`

### Cores sólidas propostas
- **active/completed**: `bg-emerald-500`
- **cooling**: `bg-amber-500`
- **risk/lost**: `bg-red-500`
- **paused**: `bg-muted-foreground/40`
- **in_progress (stage)**: `bg-primary` (navy)
- **Spotlight progress**: `hsl(var(--primary))`

Resultado: barras flat, sólidas, sem shimmer, sem gradiente — visual limpo e profissional.

