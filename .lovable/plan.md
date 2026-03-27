

# Plano: Elevar KPI Strip do Dashboard do Cliente

## Problema

Os 4 KPIs estão visualmente planos — sem ícones, sem micro-barra de progresso, sem hierarquia visual clara. São apenas label + número em cards genéricos.

## Melhorias

### 1. Ícones semânticos por KPI
Cada card ganha um ícone em círculo colorido (`bg-{color}/10`) à esquerda do conteúdo:
- Obras ativas: `Building2` com fundo navy/10
- Progresso médio: `TrendingUp` com fundo baseado no tone
- Próximo prazo: `Calendar` com fundo baseado no tone
- Aprovações: `ClipboardCheck` com fundo baseado no tone

### 2. Mini barra de progresso no card de "Progresso médio"
Barra horizontal fina (4px) abaixo do valor mostrando o percentual visualmente, com cor semântica.

### 3. Subtítulo contextual
- Obras ativas: sem subtítulo
- Progresso médio: "média geral"
- Próximo prazo: nome do projeto com prazo mais próximo (já disponível via `nearestDeadline.name`)
- Aprovações: "pendentes" quando > 0, "em dia" quando 0

### 4. Tipografia e espaçamento refinados
- Valor em `text-2xl font-bold` para maior destaque
- Label em `text-[11px] uppercase tracking-wider` mais discreto
- Padding aumentado para `px-5 py-4`
- Layout flex horizontal: ícone | bloco texto

### 5. Hover sutil
`hover:border-border hover:shadow-sm transition-all` para feedback tátil.

## Arquivo editado

| Arquivo | Ação |
|---|---|
| `src/components/client-dashboard/DashboardKpiStrip.tsx` | Reescrever com ícones, mini-barra e subtítulos |

## Detalhes técnicos

- Props permanecem idênticas (retrocompatível)
- Ícones do lucide-react (já disponível)
- Sem novas dependências

