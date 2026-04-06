

## Plano: Melhorar visibilidade do fundo verde no "Operação sob controle"

O problema está na linha 387 do `InternalDashboard.tsx` — o fundo usa `bg-status-success/5` (5% de opacidade), que é praticamente invisível, especialmente no modo claro com fundo acinzentado.

### Alteração

No arquivo `src/pages/internal/InternalDashboard.tsx`, linha 387:

- Aumentar `bg-status-success/5` para `bg-status-success/10` (dobrar a opacidade do fundo)
- Aumentar `border-status-success/20` para `border-status-success/30` (borda acompanha)
- Aumentar o ícone container de `bg-status-success/10` para `bg-status-success/15`

Isso mantém a sutileza premium mas torna o fundo verde claramente perceptível como um estado positivo.

