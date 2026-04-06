

## Redesign do "Orçamento por Empresa" — Estilo Dashboard Premium

### Problema
O gráfico atual usa Recharts com barras brutas em vermelho coral (`--primary: 8 81% 53%`) e navy sobrepostas. Isso cria um visual pesado e desalinhado do dashboard, que usa superfícies sutis, gradientes controlados e barras customizadas em CSS.

### Solução
Substituir o BarChart do Recharts por **barras customizadas em CSS** — exatamente como o `ProjectProgressChart` do dashboard faz. Isso garante controle total sobre cores, tamanhos, hover effects e tipografia.

### Alterações em `src/components/clients/ClientRevenueChart.tsx`

**Remover**: Recharts (BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer)

**Novo layout**:
- Header mantém o padrão `panel` com ícone + título + KPIs inline + ChartExportButton
- Corpo: lista de empresas, cada uma com:
  - Nome da empresa à esquerda (text-[12px] font-medium)
  - Duas barras horizontais em CSS (uma para "Orçado" em `bg-primary/20` com borda `bg-primary`, outra para "Realizado" em `bg-navy` com opacity)
  - Barra de orçado como fundo (track) e barra de realizado sobreposta — estilo progress bar
  - Percentual consumido à direita em `font-mono-data`
  - Valores em hover (tooltip via `group-hover` CSS ou title attribute)
- Cores: Orçado = track claro (`bg-muted/40`), Realizado = `bg-[hsl(var(--navy))]` preenchimento
- Hover: `hover:bg-muted/50` na linha, transição 0.15s
- Animação: staggered fade-in por linha

### Resultado esperado
Visual idêntico ao `ProjectProgressChart` — barras horizontais limpas, tipografia refinada, sem dependência de Recharts para este componente.

