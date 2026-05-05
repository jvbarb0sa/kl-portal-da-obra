
# Refino do Painel do Cliente — PRD v2 (sem financeiro)

Princípio: o cliente acompanha, decide e fala com a KL. Não administra, não vê financeiro. Refino editorial sobre o que já existe — sem redesign.

## 1. Remoção crítica do financeiro

**Arquivos a editar / excluir**
- `src/pages/client/ClientProjectDetail.tsx`: remover import de `ClientFinancialTab`, item da tab `financial` (com `DollarSign`) e o `<TabsContent value="financial">`.
- `src/components/client-project/ClientFinancialTab.tsx`: **excluir**.
- `src/hooks/useClientFinancialSignals.ts`: **excluir** (hook só usado pelo cliente; verificar imports antes).
- Auditar `ClientDashboard`, `DashboardHero`, `DashboardProjectSpotlight`, `DashboardActivityFeed`, `DashboardQuickAccess` para qualquer KPI/card/CTA com valor monetário, "saldo", "vencimento", "risco financeiro", "próximo pagamento" — remover.
- `CommandPalette` (basePath `/client`): remover ações financeiras se existirem.

## 2. Nova arquitetura de navegação (sidebar)

Reescrever grupos em `src/layouts/ClientLayout.tsx`:

```text
GERAL
  Resumo            /client/dashboard

ACOMPANHAR
  Obras             /client/projects
  Atualizações      /client/timeline
  Documentos        /client/documents

DECIDIR
  Aprovações        /client/approvals     [novo]

FALAR COM A KL
  Mensagens         /client/chat          [novo]
  Chamadas          /client/calls
  Equipe            /client/team

CONTA (rodapé)
  Perfil · Configurações · Trocar Portal · Sair
```

Renomear labels: `Visão Geral → Resumo`, `Minhas Obras → Obras`, `Cronograma → Atualizações`, `Equipe Técnica → Equipe`.

## 3. Novas rotas

**`/client/approvals`** — `src/pages/client/ClientApprovals.tsx` (novo)
- Header: título + contagem de pendentes.
- Tabs: Pendentes · Aprovadas · Reprovadas · Todas.
- Lista unificada de `approvals` (já filtra por `project_id` do cliente via RLS) consumindo `useApprovals`/`useClientRelationshipSignals`.
- Linha: tipo · obra · título · solicitado em · prazo · ação.
- Dialog de detalhe (Dialog, não Drawer) com Aprovar / Reprovar (motivo obrigatório). Reprovação usa AlertDialog. Audit log.
- Adicionar rota em `src/App.tsx`.

**`/client/chat`** — `src/pages/client/ClientChat.tsx` (novo)
- Reuso de `src/components/chat/ChatLayout.tsx` (mesma engine do interno) com filtro de conversas onde o cliente é membro e agrupamento por obra.
- Sem canal global, sem lista estilo WhatsApp; entrada também a partir do detalhe da obra.
- Adicionar rota em `src/App.tsx` e badge de não lidas via `useChatUnreadCount`.

## 4. Bottom nav mobile (`MobileBottomNav` portal=client)

```text
Resumo · Obras · Aprovações · Mensagens · Mais
```

`Mais` (sheet): Atualizações, Documentos, Chamadas, Equipe, Perfil, Configurações, Trocar Portal, Sair.
Regras: máximo 5 itens; Aprovações sempre se houver pendência; Mensagens sempre se houver não lidas.

## 5. Badges

Em `ClientLayout`:
- `Aprovações` → contagem de pendentes (`usePendingApprovalsCount`), laranja.
- `Mensagens` → não lidas (`useChatUnreadCount`), laranja; vermelho só se vencidas/críticas.
- `Atualizações` → "novo desde último acesso" (cinza/azul discreto). Implementar marcador `lastSeenAt` em `localStorage` por usuário.
- Remover badge de contagem de obras ativas em `Obras` (não é obrigação cognitiva).
- Proibido: NEW, HOT, BETA, badges decorativos.

## 6. Microcopy (subtítulos das páginas)

Aplicar nos heroes/headers existentes os textos do PRD §12 (Resumo, Obras, Atualizações, Documentos, Aprovações, Mensagens, Chamadas, Equipe). Nada inflado.

## 7. Configurações (`ClientSettings`)

Reduzir a 4 blocos: Notificações (Push, E-mail, Menções, Aprovações, Atualizações da obra), Aparência, Segurança, Conta. Remover qualquer aba financeira / integrações / interna.

## 8. Command Palette (cliente)

Ajustar ações disponíveis quando `basePath="/client"`: abrir obra mais recente, ver aprovações pendentes, solicitar chamada, últimas atualizações, documentos recentes, enviar mensagem, baixar relatório, trocar portal. Banir entradas de financeiro/analytics/usuários.

## 9. Detalhe da obra (`ClientProjectDetail`)

Tabs finais: Visão geral · Cronograma · Atualizações · Documentos · Aprovações · Equipe. Sem `Financeiro`. Botão "Mensagens" abre conversa da obra em `/client/chat`.

## 10. Visibilidade & segurança

Garantir filtros `is_client_visible` em updates/documents (já existe em `useClientRelationshipSignals` para updates; auditar `documents` e `comments`). RLS em `approvals` precisa permitir SELECT/UPDATE pelo cliente do projeto e bloquear comentários internos.

## 11. Active state e section labels

Manter o trilho lateral laranja sutil já existente (3px, 55% altura). Section labels em uppercase, 10px, `letter-spacing 0.14em`, `rgba(255,255,255,0.35)` — já no padrão; só renomear textos para `GERAL / ACOMPANHAR / DECIDIR / FALAR COM A KL / CONTA`.

## 12. Memória

Atualizar `mem://index.md` com referência ao novo PRD (`PRD_PAINEL_CLIENTE.md` v2): cliente sem financeiro, navegação por intenção, rotas `/client/approvals` e `/client/chat` obrigatórias, badges com significado operacional.

## Detalhes técnicos

- Não tocar em `src/integrations/supabase/{client,types}.ts` nem `.env`.
- `ClientChat` reaproveita `useChatData` filtrando conversas onde `current user` é membro e há `project_id` vinculado a obras do cliente.
- `ClientApprovals` usa hook novo `useClientApprovals(status?)` agregando todas as obras do cliente (lista de `projectIds` via `getStoreProjects()` filtrado por `client_id`).
- z-index: usar tokens já padronizados (`z-modal`, `z-overlay`, `z-dropdown`).
- Excluir `ClientFinancialTab.tsx` e `useClientFinancialSignals.ts` somente após `rg` confirmar nenhuma referência remanescente.
- Migration RLS para `approvals` se faltar política de cliente — verificar antes via `supabase--read_query`.

## Checklist final (PRD §26)

Sem item financeiro · sem aba financeira · `/client/approvals` existe · `/client/chat` existe · linguagem humana · grupos por intenção · badges com significado · bottom nav ≤5 · Conta no rodapé · nada parece interno · active sutil · visibilidade respeitada.
