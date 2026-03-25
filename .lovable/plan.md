

## Plano: Análises Avançadas — Upgrade completo da página

A página atual tem apenas 2 gráficos (Curva S + ABC) e 4 KPIs genéricos. O upgrade transforma isso num painel analítico de nível operacional com múltiplas visualizações, tabs organizadas e insights contextuais.

### O que muda

**1. Layout com Tabs** — Organizar em 3 abas: "Visão Geral", "Curva S", "Curva ABC"
- Filtros globais (projeto + período) ficam acima das tabs, aplicam a todas

**2. Tab "Visão Geral" (nova)**
- **KPIs reformulados** — 6 cards com micro-sparklines e indicadores semânticos:
  - Orçamento Total / Realizado / Saldo Restante
  - Avanço Físico Médio / Desvio Custo vs Físico / Itens Pendentes
  - Cada KPI com indicador de tendência (positivo/negativo/neutro) e interpretação contextual (como SmartKpiCard do dashboard)
- **Gráfico de Distribuição por Categoria** — Donut chart (recharts PieChart) mostrando proporção de custos por categoria (material, mão de obra, equipamento, etc.)
- **Gráfico de Custos Mensais** — Bar chart empilhado por categoria ao longo dos meses, mostrando evolução temporal da composição de gastos
- **Tabela Resumo por Projeto** — Quando "Todos os Projetos" selecionado: tabela compacta com nome, orçamento, realizado, % usado, progresso físico, desvio — ordenável

**3. Tab "Curva S" (existente, melhorada)**
- Adicionar bloco de "Diagnóstico" abaixo do gráfico: texto contextual que interpreta a curva (ex: "Projeto 32% adiantado financeiramente em relação ao avanço físico — risco de sobrepreço")
- Adicionar indicadores inline: IDP (Índice de Desempenho de Prazo) e IDC (Índice de Desempenho de Custo)
- Quando "Todos os Projetos": mostrar mini S-curves lado a lado (grid 2 colunas) para comparação

**4. Tab "Curva ABC" (existente, melhorada)**
- Adicionar tabela detalhada abaixo do gráfico com colunas: Item, Valor, % Individual, % Acumulado, Classe
- Adicionar resumo por zona: "Classe A: 3 itens representam 78% dos custos"

### Componentes novos
- `src/components/dashboard/CategoryDonutChart.tsx` — Donut por categoria
- `src/components/dashboard/MonthlyCostStackedChart.tsx` — Barras empilhadas mensais
- `src/components/dashboard/AnalyticsProjectTable.tsx` — Tabela resumo multi-projeto
- `src/components/dashboard/SCurveDiagnostic.tsx` — Bloco de diagnóstico IDP/IDC
- `src/components/dashboard/ABCDetailTable.tsx` — Tabela detalhada ABC

### Arquivos editados
- `src/pages/internal/InternalAnalytics.tsx` — Reestruturar com Tabs, novos KPIs, composição dos novos componentes
- `src/components/dashboard/SCurveChart.tsx` — Expor dados para diagnóstico
- `src/components/dashboard/ABCCostChart.tsx` — Expor dados para tabela

### Detalhes técnicos
- Usa `recharts` PieChart para donut e BarChart empilhado
- Tabs via `@radix-ui/react-tabs` (já disponível)
- Todos os dados derivados dos stores existentes (`projectStore`, `checklistStore`) — sem mudanças de banco
- KPIs usam lógica de IDP = progresso_físico / progresso_temporal e IDC = orçamento_proporcional / realizado
- Mantém exportação PNG/PDF existente em todos os gráficos

