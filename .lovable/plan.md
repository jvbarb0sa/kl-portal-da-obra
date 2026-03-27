

# Plano: Remover nomes de página duplicados do header

## Problema
Na barra superior (header) de ambos os portais, o componente `Breadcrumbs` exibe o nome da página (ex: "Dashboard", "Projetos", "Timeline"). Logo abaixo, o `PageHero` repete esse mesmo nome. Isso é redundante.

## Solução
Remover o componente `Breadcrumbs` do header desktop e do header mobile em ambos os layouts.

### Arquivos a editar

**1. `src/layouts/InternalLayout.tsx`**
- Desktop header (linha 187-189): remover `<Breadcrumbs />` do bloco esquerdo
- Mobile header (linha 170): remover `<Breadcrumbs />`
- Manter o espaço do header apenas com search + notifications + avatar

**2. `src/layouts/ClientLayout.tsx`**
- Desktop header (linha 183-185): remover `<Breadcrumbs />` do bloco esquerdo
- Mobile header (linha 172): remover `<Breadcrumbs />`

### Nota
O componente `Breadcrumbs.tsx` continuará existindo no código, pois ele pode ser útil futuramente em páginas de detalhe (ex: "Projetos > Ed. Lotus Tower"). Apenas será removido dos headers dos layouts.

