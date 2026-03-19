

# Remover logo, "Hub da Obra" e headline no mobile

O usuário quer reverter o posicionamento vertical (voltar `justify-center`) e remover apenas estes elementos no mobile:
1. Logo + "Hub da Obra" (linhas 197-204)
2. Headline "Acessar sua obra" + "Insira seus dados para continuar" (linhas 207-214)

## Mudanças em `src/pages/Login.tsx`

1. **Linha 194** — Reverter o container para `justify-center` (remover `justify-start pt-16 md:pt-20 lg:justify-center lg:pt-0`, voltar para o original com `justify-center`)

2. **Linhas 197-204** — Remover o bloco inteiro do logo mobile (o `lg:hidden` div com logo + "Hub da Obra")

3. **Linhas 207-214** — Remover o bloco inteiro do headline ("Acessar sua obra" e "Insira seus dados para continuar")

O toggle passa a ser o primeiro elemento do form. Nada mais muda.

