

## Analise de Product Design: O que falta para um resultado extraordinario

Revisei todas as paginas e componentes do portal do cliente. O que existe hoje:

- Dashboard Home com saudacao, updates, compromissos, prazos, grid de obras
- Detalhe do projeto com hero, timeline, galeria, documentos, chamadas, aprovacoes
- Cronograma (Gantt/feed mobile)
- Documentos com filtro e upload
- Chamadas com agendamento
- Tecnicos com status ativo e contato
- Perfil e Configuracoes
- Notificacoes in-app
- Relatorio HTML e cron semanal

### Gaps identificados — organizados por impacto

---

### 1. Checklist Visivel ao Cliente (alto impacto)

O checklist ja existe internamente (`checklistStore`), alimenta o progresso, mas o cliente nunca ve os itens individuais. Mostrar um checklist read-only por etapa no detalhe do projeto daria ao cliente a sensacao de transparencia total — "vejo exatamente o que foi feito e o que falta".

**Onde:** Nova secao colapsavel dentro de cada etapa no `ClientProjectDetail`, ou como sub-tab de "Etapas".

---

### 2. Status de Presenca da Equipe KL — "Quem esta na obra agora" (alto impacto)

A pagina de Tecnicos mostra quem e lider de etapas `in_progress`, mas nao ha presenca real. Um sistema simples de presenca (hook `usePresence` ja existe) mostraria ao cliente quem esta online/ativo naquele momento no sistema, criando a sensacao de "equipe trabalhando agora".

**Onde:** Indicador de presenca na pagina de Tecnicos e no Dashboard Home.

---

### 3. Notificacao com Badge na Tab "Aprovacoes" (medio impacto)

Quando ha aprovacoes pendentes, nao existe nenhum indicador visual na tab do `ClientProjectDetail` nem no menu de navegacao. O cliente precisa entrar na tab para descobrir. Um badge numerico vermelho na tab e um banner no Dashboard resolvem isso.

**Onde:** Badge na TabsTrigger de "Aprovacoes" no detalhe do projeto + card de alerta no Dashboard.

---

### 4. Empty State do Dashboard quando tudo esta em dia (medio impacto)

Quando nao ha updates recentes, nenhuma chamada e nenhum prazo urgente, o Dashboard fica com 3 cards dizendo "nenhum". Isso transmite ausencia em vez de tranquilidade. Um estado "tudo em dia" positivo ("Suas obras estao progredindo normalmente") seria mais premium.

**Onde:** `ClientDashboard.tsx` — logica condicional quando todos os cards estao vazios.

---

### 5. Deep Link nas Notificacoes para Aprovacoes (medio impacto)

As notificacoes de aprovacao levam o usuario ao projeto, mas nao abrem automaticamente a tab de Aprovacoes. O cliente precisa clicar manualmente. Um `?tab=approvals` no link e leitura do query param no `ClientProjectDetail` resolveriam.

**Onde:** `NotificationDropdown.tsx` (link) + `ClientProjectDetail.tsx` (leitura do param).

---

### 6. Galeria — Indicador de "Novas fotos" (baixo-medio impacto)

Quando novas fotos sao adicionadas, o cliente nao sabe sem entrar na tab Galeria. Um badge "3 novas" na tab ou um mini-card no Dashboard ("4 fotos adicionadas esta semana") aumentaria o engajamento.

**Onde:** Dashboard card + badge na tab.

---

### 7. Feedback apos Aprovacao — Confirmacao Visual (baixo impacto, alto polish)

Apos o cliente aprovar ou rejeitar, a UI simplesmente refaz a query. Uma microinteracao de confirmacao (toast ja existe, mas um icone de check animado inline no card da aprovacao antes dele mover para "Historico") daria a sensacao de acao concluida.

**Onde:** `ClientApprovals.tsx` — animacao de transicao no card.

---

### Plano de Implementacao

| # | Feature | Arquivos |
|---|---------|----------|
| 1 | Checklist visivel ao cliente (read-only por etapa) | Criar `ClientStageChecklist.tsx`, editar `ClientProjectDetail.tsx` |
| 2 | Badge de aprovacoes pendentes nas tabs + Dashboard alert | Editar `ClientProjectDetail.tsx`, `ClientDashboard.tsx` |
| 3 | Empty state positivo "tudo em dia" no Dashboard | Editar `ClientDashboard.tsx` |
| 4 | Deep link notificacao → tab de aprovacoes | Editar `NotificationDropdown.tsx`, `ClientProjectDetail.tsx` |
| 5 | Badge "novas fotos" na galeria + card no Dashboard | Editar `ClientProjectDetail.tsx`, `ClientDashboard.tsx` |
| 6 | Feedback visual apos aprovar/rejeitar | Editar `ClientApprovals.tsx` |
| 7 | Presenca online dos tecnicos (reutilizar `usePresence`) | Editar `ClientTeam.tsx`, `ClientDashboard.tsx` |

### Abordagem

Todos os itens acima usam dados que ja existem no sistema — nao requerem novas tabelas nem edge functions. Sao refinamentos de UX e "conectores" entre features existentes que estao isoladas. O impacto e desproporcional ao esforco: pouco codigo, muita percepcao de qualidade.

Posso implementar todos os 7 itens de uma vez.

