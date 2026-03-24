

## Refinamento Premium do MessageBubble

### O que ainda parece template

1. **Reply quote** na bolha recebida usa mesma cor do fundo (`#f0f2f5` sobre `#f0f2f5`) -- zero contraste
2. **Hover de imagem** com overlay escurecendo + lupa centralizada -- padrao generico de galeria
3. **Reaction pills** com `hover:scale-105` -- efeito "bounce" proibido pela disciplina anti-AI
4. **Audio player** botao play com sombra pesada (`0 2px 8px`) -- ruido visual
5. **File card** com icone em box quadrado colorido -- visual de file manager generico
6. **System message** com `italic` e fundo `rgba(0,0,0,0.04)` -- quase invisivel e generico
7. **Hover toolbar** com `scale-95 -> scale-100` transition -- animacao de "pop-in" desnecessaria

### Correcoes

**Reply quote**: Recebida usa `#e8ecf1` (mais escuro que `#f0f2f5`), enviada mantém `rgba(255,255,255,0.1)`.

**Imagem hover**: Remover overlay escuro e lupa. Manter apenas cursor pointer para abrir lightbox. Sem efeitos.

**Reactions**: Remover `hover:scale-105`. Usar apenas mudanca de background no hover.

**Audio play button**: Reduzir sombra para `0 1px 3px rgba(0,0,0,0.1)`. Tamanho de `h-11 w-11` para `h-9 w-9` (mais compacto).

**File card**: Icone direto sem box wrapper colorido. Remover o quadrado de fundo, manter apenas o icone com cor.

**System message**: Remover `italic`. Usar `font-medium` e fundo `#f0f2f5` solido com borda `1px solid #e2e8f0`.

**Hover toolbar**: Remover transicao de `scale-95 -> scale-100`. Usar apenas `opacity-0 -> opacity-100`.

### Arquivo
- `src/components/chat/MessageBubble.tsx`

