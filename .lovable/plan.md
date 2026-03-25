

## Plano: Corrigir UX dos KPI Cards na Análises

### Problema
Os valores monetários nos KPI cards estao sendo cortados (truncados) porque o grid de 6 colunas em telas xl nao comporta strings como "R$ 3.150.000,00". O texto simplesmente transborda o container.

### Solucoes

**1. SmartKpiCard.tsx** — Tornar o valor responsivo e impedir truncamento:
- Reduzir font-size do valor de `text-[22px]` para `text-[18px]` como base
- Adicionar `truncate` como fallback de seguranca
- Adicionar `min-w-0` no container para permitir que o texto encolha no grid

**2. InternalAnalytics.tsx** — Ajustar grid para caber os valores:
- Mudar de `xl:grid-cols-6` para `xl:grid-cols-3 2xl:grid-cols-6`
- Isso garante que em telas entre 1280-1536px os cards tenham espaco suficiente
- Nos 6 colunas (2xl+), o font menor do card acomoda os valores

**3. Opcional: abreviar valores grandes** — Adicionar logica no `formatCurrency` ou inline para usar formato compacto ("R$ 3,15M") quando o valor exceder um threshold, mantendo o valor completo em tooltip.

### Arquivos editados
- `src/components/dashboard/SmartKpiCard.tsx` — Font responsivo, overflow safety
- `src/pages/internal/InternalAnalytics.tsx` — Grid breakpoints ajustados

