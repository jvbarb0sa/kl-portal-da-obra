

## Plano: Ajustar posicionamento do "Desenvolvido por FCS-STUDIO"

**Problema**: O tag "Desenvolvido por FCS-STUDIO" usa `fixed` positioning com `z-10`, ficando por cima de botões, cards e outros elementos interativos em várias telas.

**Arquivos afetados** (3 locais):

1. **`src/layouts/InternalLayout.tsx`** (linha 198)
   - Trocar de `fixed bottom-20 md:bottom-3 right-4 z-10` para um posicionamento estático dentro do fluxo da página
   - Colocar como último elemento do `<main>`, com `text-right pr-4 pb-2 pt-4` — sem `fixed`, sem `z-index`

2. **`src/layouts/ClientLayout.tsx`** (linha 156-161)
   - Adicionar o mesmo tag (atualmente não existe no ClientLayout) de forma estática no final do `<main>`, mesma abordagem

3. **`src/pages/Login.tsx`** (linha 393)
   - Já usa `absolute bottom-5` dentro do container de login — manter mas reduzir `z-index` para `z-0` e adicionar `pointer-events-none` para não bloquear cliques

4. **`src/pages/ResetPassword.tsx`** (linha 153-159)
   - Já está no fluxo normal (não fixed), sem problema — manter como está

**Resultado**: O tag fica visível no rodapé do conteúdo sem sobrepor elementos interativos.

