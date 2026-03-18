

## Plano: Substituir ícone Building2 pela logo real da empresa

Você enviou duas versões do logo:
- **BRANCA_LARANJA.svg** — logo branca com detalhes laranja (para fundos escuros / sidebar)
- **PRETA_LARANJA.svg** — logo preta com detalhes laranja (para fundos claros)

### O que será feito

1. **Copiar os SVGs** para `src/assets/logo-white.svg` e `src/assets/logo-dark.svg`

2. **Substituir o ícone `Building2`** pela logo real em 3 arquivos:
   - `src/pages/Login.tsx` — painel esquerdo (branding) e mobile header
   - `src/layouts/ClientLayout.tsx` — sidebar header
   - `src/layouts/InternalLayout.tsx` — sidebar header

3. Em cada lugar, importar o SVG como `<img>` com tamanho adequado (~20-32px de altura), removendo o wrapper `gradient-primary` e o ícone `Building2`.

4. Usar a versão **preta** por padrão (fundo claro) e a versão **branca** na área de branding escura do login (painel esquerdo).

### Arquivos alterados
- `src/assets/logo-white.svg` (novo)
- `src/assets/logo-dark.svg` (novo)
- `src/pages/Login.tsx`
- `src/layouts/ClientLayout.tsx`
- `src/layouts/InternalLayout.tsx`

