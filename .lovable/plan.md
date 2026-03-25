

## Corrigir consumo de orçamento: custos não refletem no "spent" do projeto

### Problema
A linha 118 de `InternalProjectDetail.tsx` exibe `project.spent` — um campo estático da tabela `projects` que nunca é atualizado quando custos são adicionados. O mesmo ocorre no dashboard e na listagem de projetos.

### Solução
Calcular o valor gasto **dinamicamente a partir dos custos reais** em vez de depender do campo `spent` estático. Isso é mais confiável do que manter um campo duplicado sincronizado.

### Mudanças

**1. `src/stores/projectSelectors.ts` — Nova função `getProjectSpent`**
- Somar `amount` de todos os custos do projeto (independente de status, ou apenas status `approved`/`paid` — depende da regra de negócio)
- Exportar a função para uso em qualquer página

**2. `src/stores/projectStore.ts` — Re-exportar `getProjectSpent`**

**3. `src/pages/internal/InternalProjectDetail.tsx` (linha 118)**
- Substituir `project.spent` por `getProjectSpent(project.id)` no MetaCard de Orçamento

**4. `src/pages/internal/InternalProjects.tsx` (linha 241)**
- Substituir `project.spent` por `getProjectSpent(project.id)` na tabela de projetos

**5. `src/pages/internal/InternalDashboard.tsx` (linhas 119, 178-190, 216)**
- Substituir `projects.reduce((s, p) => s + p.spent, 0)` por soma via `getProjectSpent` para cada projeto

**6. `src/pages/internal/InternalCosts.tsx`**
- Onde exibe consumo orçamentário por projeto, garantir que usa a mesma função

### Regra de negócio (a confirmar)
- **Opção A**: Somar TODOS os custos (pendente + aprovado + pago) — reflete compromisso total
- **Opção B**: Somar apenas custos com status `approved` ou `paid` — reflete gasto confirmado

Vou implementar a **Opção A** (soma total) por padrão, pois dá visibilidade ao compromisso financeiro real.

### Arquivos modificados
- `src/stores/projectSelectors.ts`
- `src/stores/projectStore.ts`
- `src/pages/internal/InternalProjectDetail.tsx`
- `src/pages/internal/InternalProjects.tsx`
- `src/pages/internal/InternalDashboard.tsx`
- `src/pages/internal/InternalCosts.tsx` (se necessário)

