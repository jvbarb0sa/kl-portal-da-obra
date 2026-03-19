

## Padronizar formatação de valores monetários

Todos os valores monetários no projeto estão formatados como `R$ 840k` ou `R$ 1200k` (divididos por 1000 com sufixo "k"). O formato desejado é o padrão brasileiro: `R$ 1.000.000,00`.

### Solução

Criar uma função utilitária `formatCurrency(value: number)` em `src/lib/utils.ts` que retorna o valor formatado como `R$ 1.000.000,00` usando `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.

### Arquivos a alterar

| Arquivo | Ocorrências |
|---|---|
| `src/lib/utils.ts` | Adicionar `formatCurrency` |
| `src/pages/internal/InternalDashboard.tsx` | KPIs (orçamento total, realizado, pendente) + tabela de projetos |
| `src/pages/internal/InternalProjects.tsx` | Coluna orçamento/gasto na tabela |
| `src/pages/internal/InternalProjectDetail.tsx` | MetaCard orçamento + total custos + tabela custos |
| `src/pages/internal/InternalCosts.tsx` | Cards resumo + tabela custos |
| `src/pages/Index.tsx` | KPIs e tabela (valores hardcoded — atualizar formato das strings) |

Todas as instâncias de `(value / 1000).toFixed(0)}k` e `value.toLocaleString('pt-BR')` serão substituídas por `formatCurrency(value)`.

