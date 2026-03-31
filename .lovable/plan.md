

## Corrigir exibição do valor gasto nos projetos

### Problema
O sistema tem duas fontes de dados financeiros:
- **Tabela `costs`** (custos operacionais internos) — usada pelo Ed. Lotus Tower
- **Tabela `payments`** (recebimentos de parcelas) — usada por Parque Verde e Reforma Aidden

A função `getProjectSpent()` só soma da tabela `costs`. Projetos que usam o sistema de parcelas/pagamentos mostram R$ 0,00.

### Solução
Incluir os pagamentos (`payments`) no cálculo do gasto exibido, sem quebrar o fluxo existente de custos.

### Arquivos alterados

**1. `src/hooks/useSupabaseData.ts`** — Adicionar query `useAllPaymentsQuery()` que busca todos os pagamentos (não apenas por projeto), para alimentar o store global.

**2. `src/stores/projectStore.ts`** — Adicionar `hydratePayments` e `getStorePayments` para armazenar pagamentos no store global.

**3. `src/stores/projectSelectors.ts`** — Atualizar `getProjectSpent()` para somar custos + pagamentos do projeto.

**4. `src/components/DataProvider.tsx`** — Incluir a query de payments e hidratar o store na inicialização.

### Detalhes técnicos
```text
getProjectSpent(projectId):
  costTotal  = sum(costs where projectId)
  payTotal   = sum(payments where projectId)
  return costTotal + payTotal
```

Isso garante que o valor exibido na lista de projetos, no dashboard e na tabela de analytics reflita a soma real de todas as movimentações financeiras, independente de qual sistema o projeto usa.

