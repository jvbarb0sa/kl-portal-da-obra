

## Melhorar o Dialog "Editar Parcela"

O dialog atual é básico — apenas campos crus sem contexto. Vou transformá-lo num painel de edição rico com informações operacionais úteis.

### O que será adicionado

**1. Header contextual** — Mostrar o status atual da parcela (badge), valor já pago, e número da parcela (ex: "Parcela #3")

**2. Contexto financeiro inline** — Ao editar o valor, mostrar:
- Quanto já foi pago nesta parcela (não editável, apenas informativo)
- Barra de progresso do pagamento
- Impacto no total contratual (como o wizard de criação já faz)
- Alerta se ultrapassar orçamento

**3. Histórico de pagamentos** — Lista compacta dos pagamentos já registrados nesta parcela (data, valor, se tem comprovante), direto no dialog

**4. Regras operacionais com estilo visual** — Substituir os checkboxes simples por cards estilizados como no `NewInstallmentWizard` (com ícones, cores e descrições)

**5. Status manual** — Permitir forçar o status da parcela (ex: marcar como "pago" manualmente mesmo sem pagamentos registrados, ou reverter)

**6. Validação visual** — Campos obrigatórios com indicador `*`, feedback de erro inline

### Arquivos a modificar

| Arquivo | Ação |
|---|---|
| `src/components/financial/InstallmentsTable.tsx` | Reescrever o dialog de edição (linhas 476-519) com todas as melhorias acima |

### Lógica

- O `editOpen` já contém o `Installment` completo, então temos acesso a `id`, `status`, `order`
- Os `payments` já estão disponíveis via props — filtrar por `installment_id === editOpen.id`
- O `budget` já está nas props para cálculo de impacto
- Sem mudanças no banco — apenas UI mais rica no mesmo dialog

