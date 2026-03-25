

## Tour Completo — Adicionar funcionalidades faltantes

### Situação atual
O tour tem 5 steps: Welcome → Dashboard → Obras → Documentos → Cronograma. Faltam: **Técnicos**, **Chamadas**, **Notificações**, **Busca Global** e **Perfil**.

### Plano

Expandir o tour de 5 para **10 steps**, adicionando anchors nos elementos que ainda não têm `data-tour`.

**Novo fluxo completo:**

| # | ID | Título | Anchor | Rota |
|---|---|---|---|---|
| 1 | welcome | Bem-vindo ao Portal | (centered) | — |
| 2 | dashboard | Visão geral | nav-dashboard | /client/dashboard |
| 3 | projects | Minhas Obras | nav-projects | /client/projects |
| 4 | documents | Documentos | nav-documents | /client/documents |
| 5 | timeline | Cronograma | nav-timeline | /client/timeline |
| 6 | team | Técnicos | nav-team | /client/team |
| 7 | calls | Chamadas | nav-calls | /client/calls |
| 8 | search | Busca Global | header-search | (current) |
| 9 | notifications | Notificações | header-notifications | (current) |
| 10 | profile | Seu Perfil | header-profile | (current) |

### Arquivos alterados

1. **`src/components/ClientTour.tsx`** — Adicionar os 5 novos steps ao array `STEPS` com textos descritivos e anchors correspondentes.

2. **`src/layouts/ClientLayout.tsx`** — Adicionar `data-tour` attributes nos elementos faltantes:
   - `nav-team` e `nav-calls` nos navItems (já tem o padrão `tourId`, só falta nos 2 itens)
   - `data-tour="header-search"` no `GlobalSearch`
   - `data-tour="header-notifications"` no `NotificationDropdown`
   - `data-tour="header-profile"` no avatar/link do perfil no header desktop

### Conteúdo dos novos steps

- **Técnicos**: "Conheça a equipe técnica responsável pela sua obra."
- **Chamadas**: "Agende chamadas e veja o histórico de reuniões com a equipe."
- **Busca Global**: "Pesquise rapidamente por projetos, documentos ou etapas."
- **Notificações**: "Fique por dentro das atualizações e alertas do seu projeto."
- **Seu Perfil**: "Acesse e edite suas informações pessoais e configurações."

### Notas
- Steps 8–10 (header elements) usam `placement: 'bottom'` pois estão no topo da tela
- O card do coachmark já suporta placement right/bottom, basta usar corretamente
- Manter a mesma estética premium atual (spotlight + coachmark card)

