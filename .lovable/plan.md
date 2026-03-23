

## Plano: Formatar campo de orçamento como moeda brasileira

### Problema
Os campos de orçamento nos formulários de edição (`InternalProjects.tsx`) e criação (`CreateProjectWizard.tsx`) usam `type="number"` e mostram o valor bruto (ex: `3150000`), quando o padrão do sistema é `R$ 3.150.000,00`.

### Solução
Trocar o input de `type="number"` para `type="text"` com máscara de moeda brasileira nos dois formulários. O valor será armazenado internamente como número, mas exibido formatado.

### Arquivos afetados

1. **`src/pages/internal/InternalProjects.tsx`** (linha 324)
   - Substituir `<Input type="number">` por input de texto com formatação
   - Criar handler que: remove caracteres não-numéricos → converte para número → formata com `formatCurrency` → atualiza state
   - O state `budget` continua armazenando o valor numérico como string para envio

2. **`src/components/CreateProjectWizard.tsx`** (linha ~232, campo de orçamento no Step 1)
   - Mesma lógica: input texto com máscara de moeda
   - O valor numérico é extraído no `handleConfirm` como já é feito (`Number(budget)`)

### Lógica do handler (compartilhada)
```
- onChange: extrair apenas dígitos do input
- Exibir via formatCurrency(valor) no campo
- Armazenar o número bruto no state para persistência
```

### Detalhes técnicos
- Label muda de `Orçamento (R$)` para `Orçamento` (o prefixo R$ já aparece no valor formatado)
- Placeholder: `R$ 0,00`
- Import `formatCurrency` de `@/lib/utils` (já disponível)

