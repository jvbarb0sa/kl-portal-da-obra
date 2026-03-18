

## Plano: Melhorar UI/UX da pagina de projetos do cliente

### Problemas identificados
- Sidebar header apertado, logo e texto "Portal do Cliente" mal alinhados
- Cards de projeto sem destaque visual, layout plano
- Pagina sem saudacao ou contexto pessoal
- Muito espaco vazio abaixo dos cards
- Nav items sem feedback visual forte

### Alteracoes

**1. Sidebar (`src/layouts/ClientLayout.tsx`)**
- Aumentar header para `h-16` com melhor espacamento
- Nav items: adicionar `rounded-lg`, padding maior (`py-2.5`), hover mais visivel
- Active state: fundo mais forte com indicador lateral colorido
- User card: avatar maior (`h-9 w-9`), separacao visual mais limpa

**2. Pagina de Projetos (`src/pages/client/ClientProjects.tsx`)**
- Adicionar saudacao "Ola, Ricardo" com data atual e emoji de mao
- Grid responsivo `grid-cols-1 lg:grid-cols-2`
- Cards: `rounded-xl`, padding `p-7`, borda superior colorida (accent bar com `border-t-2 border-primary`)
- Hover: transicao de elevacao e leve translate-y (`hover:-translate-y-0.5`)
- Barra de progresso mais grossa via StageProgress
- Adicionar endereco do projeto como info extra nos cards

**3. Barra de progresso (`src/components/StageProgress.tsx`)**
- Aumentar de `h-1.5` para `h-2` para melhor visibilidade

**4. CSS global (`src/index.css`)**
- Panel: mudar de `rounded-lg` para `rounded-xl`
- Melhorar shadow-card-hover para mais profundidade

### Arquivos alterados
- `src/layouts/ClientLayout.tsx`
- `src/pages/client/ClientProjects.tsx`
- `src/components/StageProgress.tsx`
- `src/index.css`

