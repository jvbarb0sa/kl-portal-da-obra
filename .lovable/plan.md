

## Melhorar KPI cards do Dashboard

### Problema
Os KPI cards mostram valores monetários longos (R$ 3.040.000,00) com `text-pipeline-value` que usa font-size grande, ficando apertado no grid de 4 colunas. O trend indicator fica espremido ao lado. Visual "triste" — cards genéricos sem hierarquia visual.

### Solução

**`src/pages/internal/InternalDashboard.tsx`** — Reestruturar layout dos KPI cards:
1. Grid responsivo: `grid-cols-2 lg:grid-cols-4` para não comprimir em telas menores
2. Separar valor e trend em linhas distintas (valor em cima, trend embaixo) em vez de `flex justify-between` na mesma linha
3. Reduzir tamanho do valor monetário para `text-2xl` e usar `font-mono-data` para alinhamento numérico limpo
4. Adicionar ícone decorativo sutil em cada KPI para dar personalidade (ex: `Wallet`, `BarChart3`, `Building2`, `AlertCircle`)
5. Trend badge com fundo colorido sutil em vez de texto solto

**`src/index.css`** — Nenhuma alteração necessária, usar classes Tailwind existentes.

### Visual proposto

```text
┌──────────────────┐  ┌──────────────────┐
│ 💰 ORÇAMENTO TOTAL│  │ 📊 REALIZADO      │
│                  │  │                  │
│ R$ 3.040.000,00  │  │ R$ 1.820.000,00  │
│ ↑ +4.2%          │  │ ↓ -2.1%          │
└──────────────────┘  └──────────────────┘
┌──────────────────┐  ┌──────────────────┐
│ 🏗 OBRAS ATIVAS   │  │ ⚠ CUSTOS PEND.   │
│                  │  │                  │
│ 2                │  │ 2                │
│ — 0              │  │ ↑ R$ 40.500,00   │
└──────────────────┘  └──────────────────┘
```

Valores em tamanho adequado, com espaçamento confortável e indicadores de trend com fundo pill colorido.

