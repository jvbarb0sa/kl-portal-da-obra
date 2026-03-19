

# Subir conteúdo do login no mobile

O conteúdo (logo, headline, form) está centralizado verticalmente com `justify-center`, o que empurra tudo para o meio da tela. No mobile isso fica baixo demais.

## Mudança

No container do lado direito (linha 194), trocar o alinhamento vertical para que no mobile o conteúdo comece mais acima:

- Mudar de `justify-center` para `justify-start pt-16 md:pt-20 lg:justify-center lg:pt-0`
- Isso posiciona o conteúdo no topo com padding adequado no mobile, mantendo centralizado no desktop

## Escopo
- 1 linha em `src/pages/Login.tsx` (linha 194)

