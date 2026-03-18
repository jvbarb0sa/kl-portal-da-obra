

## Plano: Gantt Timeline Premium — Ambos os Portais

### Problemas Atuais
- Barras finas e simples, sem impacto visual
- Sem linha de "hoje" para referência temporal
- Sem indicador de progresso nas barras de projeto
- Stages não colapsáveis — fica visualmente poluído
- Sem % de progresso visível nas barras
- Sem diferenciação visual entre projeto e etapa
- Header de meses sem grid vertical guia

### Melhorias

#### Visual das Barras
- Barras de **projeto**: mais altas (h-7), com gradiente sutil, bordas arredondadas, label do progresso dentro da barra quando larga o suficiente
- Barras de **etapa**: h-4 com barra de progresso interna (fill animado), cor sólida
- Barra de progresso real sobreposta na barra do projeto (preenchimento parcial com cor mais intensa)

#### Linha de "Hoje"
- Linha vertical vermelha/primary tracejada marcando a data atual, com label "Hoje" no topo

#### Grid Vertical
- Linhas verticais pontilhadas suaves nos meses, atravessando todo o chart — dá profundidade

#### Projetos Colapsáveis
- Ícone ChevronRight/ChevronDown no label do projeto
- Click no chevron toggle stages (sem navegar)
- Click no nome ainda navega ao detalhe
- Iniciar expandido

#### Progresso no Label
- Badge com % do projeto ao lado do nome na coluna esquerda
- Stages mostram mini progress bar inline no label

#### Header Melhorado
- Sticky left column (w-56)
- Meses com background alternado sutil para facilitar leitura

#### GanttTooltip
- Adicionar duração em dias
- Adicionar responsável (leader) quando disponível

### Arquivos

- `src/components/GanttTooltip.tsx` — adicionar duração e responsável
- `src/pages/client/ClientTimeline.tsx` — reescrever com melhorias
- `src/pages/internal/InternalTimeline.tsx` — reescrever com melhorias

Nenhum componente novo. Reutiliza Badge, cn, Tooltip existentes.

