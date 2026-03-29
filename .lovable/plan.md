

# Trocar font-bold por font-semibold em todo o projeto

## Resumo
Substituir todas as ocorrencias de `font-bold` (weight 700) por `font-semibold` (weight 600) no projeto inteiro — tanto nos componentes `.tsx` quanto no CSS global.

## Escopo
- **39 arquivos `.tsx/.ts`** com ~408 ocorrencias de `font-bold` em classes Tailwind
- **1 arquivo CSS** (`src/index.css`) com `font-bold` em `.section-label`, `.page-title` e `table thead th` (inline `font-weight: 700`)
- Substituicao direta: `font-bold` → `font-semibold` e `font-weight: 700` → `font-weight: 600`

## Abordagem
Buscar-e-substituir global em todos os arquivos do `src/` e alterar:
1. Classe Tailwind `font-bold` → `font-semibold`
2. CSS `font-weight: 700` → `font-weight: 600` no `index.css`

Nenhuma mudanca funcional — apenas peso tipografico.

