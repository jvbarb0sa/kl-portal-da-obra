

## Custos e Compras — Visualização separada por obra

### Mudança

Reestruturar a página `InternalCosts` para agrupar custos por projeto (centro de custo). Cada obra terá sua própria seção com resumo financeiro individual (pendente/aprovado/pago) e tabela de custos.

### Arquivo a alterar

**`src/pages/internal/InternalCosts.tsx`** — reescrita completa do layout:

1. Agrupar `costs` por `projectId` usando `projects` para obter o nome e orçamento
2. Para cada projeto, renderizar:
   - Header com nome da obra e orçamento total
   - Mini-resumo com 3 cards (Pendente, Aprovado, Pago) — valores daquele projeto
   - Tabela de custos filtrada (sem coluna "Projeto", já que é implícito)
3. Remover o somatório global do topo
4. Manter o mesmo estilo visual (panel, StatusBadge, formatCurrency, font-mono-data)

### Estrutura visual

```text
Custos e Compras
Controle financeiro por obra

┌─ Ed. Aurora Tower ──────────────────────────┐
│  [Pendente R$12.500] [Aprovado R$68.000] [Pago R$45.000] │
│  ┌──────────────────────────────────────────┐│
│  │ Descrição | Categoria | Fornecedor | ... ││
│  │ ...                                      ││
│  └──────────────────────────────────────────┘│
└─────────────────────────────────────────────┘

┌─ Res. Parque Verde ─────────────────────────┐
│  ...                                         │
└─────────────────────────────────────────────┘
```

Nenhum arquivo novo necessário. Apenas reestruturação do `InternalCosts.tsx`.

