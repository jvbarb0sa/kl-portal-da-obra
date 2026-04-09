

# Consolidar Custos no Painel Financeiro da Obra

## Contexto
Atualmente os custos podem ser lançados em dois lugares: na aba "Custos" dentro do detalhe do projeto (`InternalProjectDetail`) e na página central de custos (`/internal/costs`). O painel financeiro da obra (`InternalProjectFinancial`) gerencia apenas parcelas e pagamentos. O usuário quer unificar: custos devem ser lançados no painel financeiro, e a aba de custos deve ser removida do detalhe do projeto.

## Plano

### 1. Remover aba "Custos" do detalhe do projeto
**Arquivo:** `src/pages/internal/InternalProjectDetail.tsx`
- Remover o `TabsTrigger` de "Custos" e o `TabsContent` correspondente
- Remover a função `CostsTab` inteira (linhas ~499-636)
- Remover imports não utilizados: `EditCostDialog`, `CostStatusSelect`, `useAddCost`, `getProjectCosts`, e tipos `CostCategory`/`CostStatus`
- Remover `addCostMutation` e `projectCosts` das variáveis do componente principal

### 2. Adicionar seção de Custos no painel financeiro
**Arquivo:** `src/pages/internal/InternalProjectFinancial.tsx`
- Importar `getProjectCosts` do projectStore e `useAddCost` do useSupabaseMutations
- Adicionar uma nova seção "Custos da Obra" abaixo das parcelas, com:
  - Tabela de custos existente (descrição, categoria, fornecedor, status, valor, data)
  - Botão "Novo Custo" que abre dialog de criação (reutilizar a mesma lógica do CostsTab removido)
  - `EditCostDialog` para edição ao clicar na linha
  - `CostStatusSelect` inline para alterar status
- Layout: seção independente com header e total, entre a tabela de parcelas e o bloco de gráficos

### 3. Ajustar BudgetCard no detalhe do projeto
- O `BudgetCard` continua exibindo o gasto total (já usa `getProjectSpent` que soma costs + payments)
- Nenhuma alteração necessária no cálculo

## Detalhes Técnicos
- A função `CostsTab` (~140 linhas) será movida para o `InternalProjectFinancial.tsx` como seção inline ou componente local
- Os imports de `EditCostDialog`, `CostStatusSelect`, `StatusBadge`, `formatCurrency` já existem ou serão adicionados ao financial page
- A página `/internal/costs` (visão consolidada de todas as obras) permanece intacta

