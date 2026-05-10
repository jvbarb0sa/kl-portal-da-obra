## Contexto

Hoje a seção **"Falar com a KL"** tem dois itens:
- **Chamadas** (`/client/calls`) — agendamento de reuniões/ligações
- **Chamados** (`/client/tickets`) — abertura estruturada de pedidos (Dúvida, Solicitação, Documento, Ajuste, Acesso ao local, Outro)

Funcionalmente são coisas diferentes, mas para o cliente final a leitura é a mesma: "canal pra falar com a KL". Nomes quase idênticos amplificam a confusão. Decisão: manter apenas **Chamados** (mais útil — é o canal estruturado, com tipo, urgência, anexo). Remover **Chamadas** do portal do cliente.

A funcionalidade de chamadas continua existindo internamente (agenda da KL e aba "Chamadas" dentro do detalhe da obra), só sai da navegação principal do cliente.

## Mudanças

### Remover do portal cliente
- `src/layouts/ClientLayout.tsx` — remover item "Chamadas" da seção "Falar com a KL"
- `src/components/MobileBottomNav.tsx` — remover item "Chamadas"
- `src/components/CommandPalette.tsx` — remover entrada de busca
- `src/components/ClientTour.tsx` — remover step do tour
- `src/App.tsx` — remover rota `/client/calls` e import do `ClientCalls`
- `src/pages/client/ClientCalls.tsx` — deletar arquivo
- `src/test/client-shell.test.ts` — remover `'Chamadas'` da lista de itens obrigatórios

### Atualizar links que apontavam para `/client/calls`
- `src/components/client-dashboard/DashboardQuickAccess.tsx` — trocar tile "Chamadas → /client/calls" por "Chamados → /client/tickets" (com contagem de tickets abertos no lugar do total de calls)
- `src/components/client-dashboard/DashboardNextAction.tsx` — se a próxima ação cair no `/client/calls`, redirecionar para `/client/tickets` (ou remover esse caminho)
- `src/components/client-dashboard/DashboardPendingActions.tsx` — mesma coisa
- `src/pages/internal/InternalAgenda.tsx` — esse link é da agenda interna; manter funcionando apontando para o detalhe da obra (`/client/projects/:id?tab=calls`) já que a aba ainda existe lá

### Não mexer (escopo interno)
- Aba "Chamadas" dentro do detalhe da obra (cliente e interno) continua, porque ali ela faz sentido contextual e não compete com "Chamados" no nível de navegação.
- `UpdateTimeline`, `Breadcrumbs`, `EventDetailPopover` continuam reconhecendo o tipo `call` para itens históricos.
- Agenda interna da KL e mutations de criar call permanecem.

## Resultado esperado

Sidebar do cliente fica:

```text
FALAR COM A KL
  🛟  Chamados
```

Sem ambiguidade. O cliente abre um chamado estruturado quando quiser falar com a KL; reuniões, quando existirem, aparecem como evento no detalhe da obra e na timeline.
