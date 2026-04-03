

## Mostrar todos os projetos ativos na página de Custos

### Problema
Atualmente, a página filtra e só exibe projetos que já possuem custos cadastrados (`projectCosts.length === 0 → return null`). Projetos sem custos ficam invisíveis, dando a impressão de que o sistema só reconhece um projeto.

### Solução
Mostrar **todos os projetos ativos** na página de Custos, cada um em sua própria seção, mesmo que ainda não tenha custos. Projetos sem custos exibem um estado vazio inline com CTA para lançar o primeiro custo.

### Mudanças em `src/pages/internal/InternalCosts.tsx`

1. **Remover o filtro que oculta projetos sem custos** (linha ~182: `if (projectCosts.length === 0) return null`)
   - Substituir por retorno do projeto com custos vazios e totais zero

2. **Ordenar projetos**: projetos com custos primeiro (por total desc), seguidos dos sem custos (alfabético)

3. **Estado vazio por projeto**: quando um projeto não tem custos, exibir uma linha sutil:
   ```
   "Nenhum custo registrado neste projeto"
   ```

4. **Atualizar KPIs globais** para refletir total de projetos listados vs. projetos com custos

### Resultado
Todos os projetos ativos aparecerão separados na tela, cada um com seu cabeçalho, orçamento e barra de progresso. Projetos sem custos ficarão visíveis mas com indicação clara de que estão vazios.

