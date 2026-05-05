---
name: Client Portal PRD v2 (no financial)
description: Painel do Cliente sem financeiro. Navegação por intenção (Geral / Acompanhar / Decidir / Falar com a KL / Conta). Rotas obrigatórias /client/approvals e /client/chat. Bottom nav 5: Resumo, Obras, Aprovações, Mensagens, Mais. Badges só com significado operacional. Fonte: PRD_PAINEL_CLIENTE_NAVIGATION_ULTRA_SEM_FINANCEIRO.md
type: feature
---

# Painel do Cliente — PRD v2

**Princípio:** o cliente acompanha, decide e fala com a KL. Não administra, não vê financeiro.

## Proibido no portal cliente
- Qualquer rota, aba, card, KPI, CTA com financeiro/custos/parcelas/pagamentos/saldo/vencimento/risco financeiro.
- `ClientFinancialTab` removida; tab `financial` em `ClientProjectDetail` removida.
- Badges decorativos (NEW/HOT/BETA), gradientes hero, copy aspiracional.

## Navegação canônica (sidebar)
```
GERAL · Resumo (/client/dashboard)
ACOMPANHAR · Obras (/client/projects) · Atualizações (/client/timeline) · Documentos (/client/documents)
DECIDIR · Aprovações (/client/approvals)
FALAR COM A KL · Mensagens (/client/chat) · Chamadas (/client/calls) · Equipe (/client/team)
CONTA (rodapé) · Perfil · Configurações · Trocar Portal · Sair
```

## Bottom nav mobile (5 itens, fixo)
Resumo · Obras · Aprovações · Mensagens · Mais

## Badges permitidos
- Aprovações: pendentes (`usePendingApprovalsCount`), laranja.
- Mensagens: não lidas (`useChatUnreadCount`), laranja.
- Atualizações: novidade desde último acesso (cinza/azul discreto).

## Rotas obrigatórias
- `/client/approvals` — `ClientApprovalsPage` agrega aprovações de todas as obras do cliente, tabs Pendentes/Aprovadas/Reprovadas/Todas.
- `/client/chat` — `ClientChat` reusa `ChatLayout`/`useChatData` filtrando conversas onde o usuário é membro.
