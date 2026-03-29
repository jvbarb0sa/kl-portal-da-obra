

## Adicionar animação framer-motion ao PageHero

Framer-motion já está instalado. A mudança é simples e localizada.

### Abordagem

Wrappear ambas as variantes (orange e default) do `PageHero` com `motion.div`, aplicando uma animação sutil de fade-in + slide-up na montagem.

### Mudanças em `src/components/PageHero.tsx`

1. Importar `motion` de `framer-motion`
2. Substituir a `<div>` raiz de ambas as variantes por `<motion.div>` com:
   - `initial={{ opacity: 0, y: 12 }}`
   - `animate={{ opacity: 1, y: 0 }}`
   - `transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}` (ease-out suave)
3. Adicionar staggered children nos elementos internos (icon, título, stats) usando `motion.div` com delays incrementais de `0.07s` para reforçar o efeito premium

### Resultado
O hero aparece com um slide-up sutil de 12px + fade-in em 400ms, com os elementos internos (ícone, texto, chips) entrando sequencialmente com micro-delay, criando uma sensação de profundidade e polimento.

