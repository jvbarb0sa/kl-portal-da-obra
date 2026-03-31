

## Corrigir cor de fundo e valor do card financeiro

### Problema 1: Cor de fundo
O `FinancialGateway` usa `bg-destructive/[0.02]` (quando há alerta) ou `bg-card` como fundo. Em ambos os casos, o card fica com um tom levemente rosado ou cinza em vez de branco sólido como os demais cards da página.

### Problema 2: Valor exibido
O card mostra "R$ 0,00 / R$ 2.777.020,00" — o valor recebido é R$ 0,00 porque o componente soma apenas registros da tabela `payments` (recebimentos avulsos). Se nenhum pagamento foi registrado contra as parcelas, o valor fica zerado. Preciso verificar se há pagamentos no banco ou se o problema é no mapeamento de dados.

### Solução

**1. `src/components/financial/FinancialGateway.tsx`**
- Trocar o fundo do card para `bg-white dark:bg-card` em todos os estados (com e sem alerta)
- Manter apenas a borda vermelha sutil para indicar alerta, sem alterar o fundo

**2. Investigar valor** 
- Verificar via query no banco se existem pagamentos para os projetos
- Se existirem e não aparecerem, corrigir o mapeamento; se não existirem, o valor está correto e o "bug" pode ser apenas a confusão entre valor contratado e valor recebido — nesse caso, ajustar o label para deixar mais claro

### Alteração no código

```tsx
// FinancialGateway.tsx — linha 46-53
// DE:
${hasAlert
  ? 'border-destructive/30 ... bg-destructive/[0.02] ...'
  : 'border-border bg-card ...'}

// PARA:
bg-white dark:bg-card
${hasAlert
  ? 'border-destructive/30 dark:border-destructive/20'
  : 'border-border hover:border-primary/30 dark:hover:border-primary/20'}
```

Isso garante fundo branco consistente com todos os outros cards da página, mantendo a borda como indicador visual de alerta.

