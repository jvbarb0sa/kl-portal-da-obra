---
name: Client Portal Vocabulary
description: Forbidden and softened words inside the client portal (/client/*). Operational language only — no financial terms.
type: constraint
---
# Client Portal Vocabulary (Locked)

Aplica-se a TUDO sob `/client/*` (páginas, componentes do dashboard do cliente, e-mails enviados ao cliente, notificações destinadas ao cliente).

## Proibido (nunca exibir ao cliente)
custo, valor, preço, parcela, pagamento, saldo, vencimento, cobrança, orçamento, financeiro, fatura, nota fiscal, receita, margem, aditivo financeiro.

Inclui variações: "financeiros", "orçamentário", "parcelas", "pagamentos", etc.

## Usar com cautela (gera ruído — preferir alternativas)
- "risco" → **Atenção necessária**
- "impacto" → descrever a consequência concreta (ex: "libera a próxima etapa")
- "atraso" / "atrasado" → **Acima do prazo** ou **Aguardando recuperação**

## Vocabulário humano preferido
- Atenção necessária
- Aguardando decisão
- Aguardando documento
- Em validação
- Próxima etapa
- Pendente com cliente
- Concluído

## Como aplicar
- Revisar labels, badges, KPIs, mensagens de empty state, copy de cards, e-mails e push notifications do portal cliente.
- Status semânticos internos (`risk`, `cooling`, `overdue`) podem permanecer no código; apenas os **labels visíveis ao cliente** devem ser traduzidos.
- O portal interno (`/internal/*`) mantém o vocabulário técnico definido em `Status Language`.
