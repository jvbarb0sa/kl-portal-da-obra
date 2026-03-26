

## Corrigir Header Duplicado no Cronograma

### Problema
A página `ClientTimeline.tsx` renderiza dois cabeçalhos:
1. O componente `<PageHero>` com título "Cronograma"
2. O cabeçalho interno do `<GanttChart>` que também renderiza título e subtítulo

### Solução
Remover o `<PageHero>` da `ClientTimeline.tsx` e deixar o `GanttChart` usar seu cabeçalho interno — ou, melhor ainda, manter o `PageHero` (padrão visual do portal) e suprimir o header interno do `GanttChart`.

**Abordagem escolhida**: Adicionar prop `hideHeader` ao `GanttChart` e passá-la como `true` no `ClientTimeline`. Assim outras páginas que usam o GanttChart (como o portal interno) não são afetadas.

### Arquivos
1. **`src/components/GanttChart.tsx`** — adicionar prop `hideHeader?: boolean`, envolver o bloco `mb-8` do título num condicional
2. **`src/pages/client/ClientTimeline.tsx`** — passar `hideHeader` ao GanttChart

