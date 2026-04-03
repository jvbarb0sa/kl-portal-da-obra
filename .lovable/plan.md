

## Custos: Seções Colapsáveis + Filtro por Projeto + Search Mais Visível

### Problemas
1. **Scroll infinito** — um projeto com 200 itens empurra todos os outros para baixo, obrigando a rolar muito para encontrar outro projeto.
2. **Search quase invisível** — o input de busca está muito discreto (text-xs, cor apagada, tamanho pequeno).

### Solução

#### 1. Seções de projeto colapsáveis (accordion)
Cada seção de projeto vira um painel que pode ser **expandido/colapsado** com um clique no cabeçalho:
- Por padrão, projetos **com custos** iniciam **colapsados** mostrando apenas o header (nome, orçamento, % e resumo pendente/aprovado/pago)
- O primeiro projeto (maior total) inicia **expandido**
- Ícone ChevronDown/ChevronUp no header indica o estado
- Clique no header alterna aberto/fechado
- Isso permite ver todos os projetos de relance sem scroll massivo

#### 2. Adicionar filtro por projeto
Adicionar um **Select de projeto** na barra de filtros, ao lado do search:
- Dropdown com todos os projetos listados
- Ao selecionar um projeto, só mostra aquele (e auto-expande)
- Opção "Todos os projetos" para limpar

#### 3. Search mais proeminente
- Aumentar o input: `h-10` em vez de `h-9`, `text-sm` em vez de `text-xs`
- Aumentar o `max-w` para `max-w-[400px]`
- Borda mais visível: adicionar `border-border/80` e `bg-background`
- Ícone de busca maior: `h-4 w-4`
- Placeholder mais curto e direto: "Buscar custo ou fornecedor..."

### Mudanças Técnicas

**Arquivo: `src/pages/internal/InternalCosts.tsx`**

1. Adicionar state `expandedProjects: Set<string>` — inicializa com o ID do primeiro projeto (maior total)
2. Adicionar state `projectFilter: string | null`
3. Envolver o conteúdo de custos de cada projeto em um bloco condicional `expandedProjects.has(project.id)`
4. Tornar o header do projeto clicável para toggle expand/collapse
5. Adicionar `Select` component na barra de filtros para filtro por projeto
6. Atualizar estilos do Input de busca

