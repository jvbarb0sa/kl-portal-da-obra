

## Padronizar todos os valores monetários com máscara R$ X.XXX.XXX,XX

### Problema
Os campos de entrada de valor (Valor R$) nos formulários de custo usam `type="number"` e exibem o número bruto (ex: `1600000`) em vez do formato brasileiro `R$ 1.600.000,00`. Isso quebra a consistência visual do sistema.

### O que já funciona
- `formatCurrency()` em `src/lib/utils.ts` já formata corretamente para exibição
- `CreateProjectWizard` e `InternalProjects` (campo orçamento) já usam máscara de moeda com `type="text"` + `inputMode="numeric"` + `formatCurrency`

### Mudanças

**1. `src/components/EditCostDialog.tsx` — Campo "Valor (R$)"**
- Trocar `type="number"` por `type="text"` + `inputMode="numeric"`
- Exibir valor formatado via `formatCurrency` no campo
- No `onChange`, extrair apenas dígitos (`replace(/\D/g, '')`) e armazenar o valor bruto em centavos ou inteiro
- No `handleSave`, converter de volta para número (`parseFloat(amount) / 100` ou direto)

**2. `src/pages/internal/InternalProjectDetail.tsx` — Formulário "Novo Custo"**
- Mesma mudança: trocar `type="number"` por `type="text"` + `inputMode="numeric"` com máscara `formatCurrency`
- Extrair dígitos no onChange, formatar na exibição

**3. Padrão aplicado** (seguindo exatamente o que `CreateProjectWizard` já faz):
```
value={amount ? formatCurrency(Number(amount)) : ''}
onChange={(e) => {
  const raw = e.target.value.replace(/\D/g, '');
  setAmount(raw);
}}
```
E no submit: `amount: Number(amount) / 100` (centavos) ou `Number(amount)` dependendo da granularidade.

### Arquivos
- `src/components/EditCostDialog.tsx`
- `src/pages/internal/InternalProjectDetail.tsx`

