

## Fix: Campo de Orçamento bugado no wizard de criação

### Problema
O campo de orçamento usa um loop destrutivo: exibe `formatCurrency(Number(budget))` como valor do input, mas no `onChange` extrai apenas dígitos (`replace(/\D/g, '')`). Isso causa crescimento exponencial — ao digitar "2", o state vira `"2"`, exibe `"R$ 2,00"`, e no próximo keystroke o `"200"` dos dígitos extraídos vira `"R$ 200,00"`, e assim por diante.

### Solução
Tratar o budget como **centavos**. A cada keystroke, extrair apenas dígitos e armazenar como string de centavos. Para exibir, dividir por 100 e formatar. Na submissão, dividir por 100 para obter o valor real.

### Arquivo: `src/components/CreateProjectWizard.tsx`

**Input do orçamento (~linha 284-291):**
```tsx
value={budget ? formatCurrency(Number(budget) / 100) : ''}
onChange={(e) => {
  const raw = e.target.value.replace(/\D/g, '');
  setBudget(raw);
}}
```

**Submissão (~linha 147):**
```tsx
budget: Math.round(Number(budget) / 100) || 0,
```

**Resumo (~linha 176):**
```tsx
formatCurrency(Number(budget) / 100)
```

