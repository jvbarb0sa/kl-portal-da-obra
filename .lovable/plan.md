

## Plano: Melhorar visualização de datas no Gantt

### Problema atual

O header do Gantt mostra marcadores de mês (`MMM yy`) como labels pequenos posicionados absolutamente sobre linhas de borda. Isso dificulta a leitura — os labels ficam sobrepostos quando muitos meses aparecem, e não há separação visual clara entre meses.

### Mudanças em `src/components/GanttChart.tsx`

1. **Header de meses mais legível**: Trocar o posicionamento absoluto dos labels de mês por um layout de grid/flex com colunas proporcionais, onde cada mês ocupa sua largura real. Capitalizar o nome do mês e usar formato mais claro (`Mar 2026` em vez de `mar 26`).

2. **Agrupar por ano**: Adicionar uma linha de ano acima dos meses — quando o range cruza anos, mostrar o ano como header agrupador (ex: `2025 | 2026`).

3. **Destaque do mês atual**: Aplicar um background sutil (highlight) na coluna do mês corrente para facilitar orientação temporal.

4. **Melhorar label "Hoje"**: Reposicionar o marcador "Hoje" para o topo do header com a data formatada (`18 Mar`), visualmente mais ancorado.

5. **Formato de datas nos projetos**: Na coluna fixa, mudar de `dd/MM/yy → dd/MM/yy` para `dd MMM yy → dd MMM yy` (ex: `15 Jan 25 → 30 Jun 25`) para melhor legibilidade.

### Arquivo

| Arquivo | Ação |
|---------|------|
| `src/components/GanttChart.tsx` | Editar — melhorar header de datas, highlight mês atual, formato de datas |

Ambos os portais (interno e cliente) usam o mesmo componente `GanttChart`, então a melhoria se aplica automaticamente aos dois.

