# PRD — KL Control System

**Owner:** KL Engenharia Elétrica LTDA
**Status:** Living document — fonte de verdade de roteamento, arquitetura e domínio
**Mandato de refino:** `KL_CONTROL_LOVABLE_SYSTEM_ULTRA.md` (raiz) é a regra suprema para qualquer refinamento de UI/UX. Hierarquia: Ultra > PRD > memórias > código.
**Última atualização:** 2026-05-05

---

## 1. Visão de produto

KL Control é a **plataforma operacional interna** da KL Engenharia Elétrica para gerenciar obras elétricas do início ao encerramento, com um portal espelho para o cliente final acompanhar progresso, financeiro e documentos.

Não é SaaS público. Não há signup aberto, não há billing, não há trial. Toda conta é provisionada pela administração via convite.

### 1.1 Princípios
- **Ferramenta, não vitrine.** Densidade funcional > efeito visual. Veja `mem://design/anti-ai-ui-rules`.
- **Refino editorial, não redesign.** Veja `mem://process/editorial-refinement-mandate`.
- **Dois portais, uma base.** Internal (operação) e Client (acompanhamento) compartilham dados; visibilidade controlada por flags.
- **Linguagem humana.** Status descrevem realidade ("ativa", "em risco", "esfriando"), nunca rótulos genéricos.
- **Segurança por padrão.** RLS em tudo, roles em tabela separada, edge functions com JWT + RBAC + Zod.

### 1.2 Personas
| Persona | Portal | Capacidades-chave |
|---|---|---|
| Admin / Gestor KL | Internal | CRUD de clientes, obras, equipe, custos, financeiro, usuários, integrações |
| Engenheiro / Time KL | Internal | Atualizações de obra, etapas, documentos, chat, agenda |
| Cliente | Client | Acompanha obras contratadas, aprova marcos, vê documentos, financeiro e timeline |

Multi-role suportado (mesmo usuário pode ter Internal + Client). Veja `mem://auth/multi-role-architecture`.

---

## 2. Stack

- **Frontend:** React 18 + Vite 5 + TypeScript 5 + Tailwind v3 + shadcn/ui
- **Estado:** Zustand (stores hidratadas via React Query) + React Query (mutations otimistas)
- **Animação:** GSAP (intros/scroll), Framer Motion (transições de rota e dialogs), Tailwind (hover/active)
- **Ícones:** `lucide-react` exclusivo
- **Backend:** Lovable Cloud (Supabase gerenciado) — Postgres + Auth + Storage + Edge Functions (Deno) + Realtime
- **IA:** Lovable AI Gateway (Gemini / GPT-5) — sem API key do usuário
- **Testes:** Vitest (unit/store) + Playwright (e2e)

---

## 3. Roteamento (fonte de verdade)

### 3.1 Públicas
| Rota | Tela | Função |
|---|---|---|
| `/` | redirect → `/login` | — |
| `/login` | `Login` | Email + senha (sem OAuth) |
| `/reset-password` | `ResetPassword` | Recuperação |
| `/activate` | `Activate` | Ativação de convite |
| `/install` | `Install` | PWA install hint |
| `/design-system` | `DesignSystem` | Showcase interno |

### 3.2 Portal Internal (`/internal/*`, guarded by `ProtectedRoute expectedPortal="internal"`)
| Rota | Tela | Função |
|---|---|---|
| `/internal/dashboard` | `InternalDashboard` | KPIs, decisões pendentes, S-curve, mapa, atividade |
| `/internal/projects` | `InternalProjects` | Lista, filtros, status tabs |
| `/internal/projects/:id` | `InternalProjectDetail` | Etapas, checklists, atualizações, docs, fotos, gantt |
| `/internal/projects/:id/financial` | `InternalProjectFinancial` | Parcelas, pagamentos, risco financeiro da obra |
| `/internal/costs` | `InternalCosts` | Entrada centralizada de custos por obra |
| `/internal/team` | `InternalTeam` | Equipe, workload, alocação |
| `/internal/clients` | `InternalClients` | Carteira, health, relacionamento |
| `/internal/timeline` | `InternalTimeline` | Feed cross-projeto |
| `/internal/agenda` | `InternalAgenda` | Eventos, recorrência, week/month |
| `/internal/chat` · `/internal/chat/:conversationId` | `InternalChat` | Mensagens, threads, menções, áudio |
| `/internal/analytics` | `InternalAnalytics` | ABC, S-curve, IA diagnóstica |
| `/internal/users` | `InternalUsers` | Convite, ban, exclusão (via edge function) |
| `/internal/social-hub` | `InternalSocialHub` | Aprovação de criativos sociais (acesso restrito) |
| `/internal/settings` | `InternalSettings` | Integrações (webhooks, conectores, Notion, Drive) |
| `/internal/profile` | `InternalProfile` | Conta, segurança, preferências |

### 3.3 Portal Client (`/client/*`, guarded by `ProtectedRoute expectedPortal="client"`)
| Rota | Tela | Função |
|---|---|---|
| `/client/dashboard` | `ClientDashboard` | Hero, spotlight de obra, atividade, acessos rápidos |
| `/client/projects` | `ClientProjects` | Obras contratadas |
| `/client/projects/:id` | `ClientProjectDetail` | Etapas, aprovações, financeiro, docs visíveis ao cliente |
| `/client/documents` | `ClientDocuments` | Docs com `visibility=client` |
| `/client/team` | `ClientTeam` | Equipe alocada |
| `/client/calls` | `ClientCalls` | Chamados / solicitações |
| `/client/timeline` | `ClientTimeline` | Updates visíveis ao cliente |
| `/client/settings` | `ClientSettings` | Notificações |
| `/client/profile` | `ClientProfile` | Conta |

### 3.4 Layouts e providers
- `AuthProvider` (raiz) — sessão, perfil, multi-role
- `DataProvider` (por portal) — hidrata Zustand a partir de React Query, gate de loading/erro
- `InternalLayout` / `ClientLayout` — sidebar, header, mobile nav, breadcrumbs, command palette
- `PortalSwitcher` — alterna portais para usuários multi-role (sessionStorage)

---

## 4. Domínios funcionais

### 4.1 Projetos (obras)
- Modelo administrado: **somente admin cria obras**. Veja `mem://business-rules/management-model`.
- Etapas com checklist; progresso da etapa = % de itens concluídos. Veja `mem://features/project-management/stage-lifecycle-management`.
- Auto-conclusão: quando todas as etapas chegam a 100%, projeto vira `completed`. Veja `mem://features/project-management/auto-completion-logic`.
- Wizard de criação propositalmente enxuto. Veja `mem://constraints/project-wizard/scalability-rationale`.

### 4.2 Financeiro
- Custos lançados **somente** no Painel Financeiro (`/internal/costs` / `/internal/projects/:id/financial`). Veja `mem://features/financial-management/centralized-cost-entry`.
- **Gasto unificado:** `spent = custos legados + pagamentos`. Veja `mem://features/financial-management/unified-spending-logic`.
- Inputs monetários gerenciam estado em centavos. Veja `mem://constraints/financial/currency-input-pattern`.
- Status de parcela derivado automaticamente, com override manual permitido. Veja `mem://features/financial-management/installment-status-logic`.
- **Risk Score** calculado em 4 pilares. Veja `mem://features/financial-management/risk-score-calculation`.
- Lógica abrangente (gap físico-financeiro, projeções). Veja `mem://features/financial-management/comprehensive-system-logic`.

### 4.3 Clientes
- Onboarding inteligente com BrasilAPI + CGU. Veja `mem://features/client-management/onboarding-and-intelligence`.
- Health, relacionamento e revenue calculados em `src/lib/client*.ts`.

### 4.4 Equipe
- Workload com alerta de sobrecarga (>4 etapas ativas por pessoa). Veja `mem://features/team-management/workload-intelligence`.

### 4.5 Documentos e visibilidade
- Toda entidade visível tem flag `visibility: internal | client`. Veja `mem://features/visibility-logic`.
- Sincronização Google Drive mapeia arquivos externos para storage interno. Veja `mem://features/documents/google-drive-integration-logic`.

### 4.6 Atualizações e timeline
- Updates respeitam visibilidade. Cliente vê apenas `client`.

### 4.7 Aprovações
- Cliente aprova marcos via `ApprovalRequestSection` / `ClientApprovals`. Hook: `useApprovals`.

### 4.8 Chat
- Conversas, membros, mensagens, reações, leituras, threads, áudio (transcrição via edge function).
- Menções via trigger de banco. Veja `mem://features/chat/sistema-de-mencoes`.

### 4.9 Agenda
- Eventos com participantes, recorrência, visualização semana/mês.

### 4.10 Notificações
- Canais: Push e E-mail. Veja `mem://features/notifications/preferences-and-channels`.

### 4.11 Analytics e IA
- Diagnóstico estruturado em JSON via Lovable AI. Veja `mem://features/ai-analytics/structured-diagnostics`.
- Identidade da IA: KLia. Veja `mem://brand/ai-identity-klia`.

### 4.12 Relatórios
- Relatórios semanais automáticos via edge function agendada. Veja `mem://features/reporting/automated-weekly-reports`.

### 4.13 Integrações
- Webhooks e conectores nativos. Veja `mem://features/settings/integrations-management`.
- Export manual para Notion. Veja `mem://features/notion-integration/dashboard-structure`.

### 4.14 Social Hub
- Aprovação de criativos. Acesso por allowlist (`src/lib/socialHubAccess.ts`).

---

## 5. Modelo de dados (schema `public`)

`approvals`, `audit_logs`, `calendar_events`, `calendar_event_attendees`, `calls`, `checklist_items`, `clients`, `client_users`, `comments`, `conversations`, `conversation_members`, `costs`, `documents`, `installments`, `messages`, `message_reactions`, `message_reads`, `notifications`, `payments`, `profiles`, `projects`, `project_photos`, `social_creatives`, `social_creative_assets`, `social_creative_versions`, `social_creative_comments`, `social_hub_access_attempts`, `stages`, `team_members`, `updates`, `user_roles`.

Regras inegociáveis:
- **Roles em `user_roles`** (nunca em `profiles`). Função `has_role(uid, role)` `SECURITY DEFINER`.
- **RLS habilitado em todas as tabelas com dados de usuário.** Veja `mem://infrastructure/security/standards`.
- **`auth.users` nunca é referenciado diretamente** pelo client — usar `profiles`.
- Nenhuma alteração em schemas reservados (`auth`, `storage`, `realtime`, `vault`).

---

## 6. Edge Functions (`supabase/functions/`)

| Função | Propósito |
|---|---|
| `ai-analytics` | Diagnóstico estruturado de obras via Lovable AI |
| `cgu-lookup` | Consulta CGU para validação de cliente |
| `generate-report` | Geração on-demand de relatório |
| `invite-user` | Cria convite e usuário (admin only) |
| `manage-user` | Ban / unban / delete (admin only). Veja `mem://architecture/edge-functions/user-management-actions` |
| `notify-email` | Envio transacional |
| `send-weekly-reports` | Cron semanal |
| `transcribe-audio` | Áudio do chat → texto |

**Padrão obrigatório** (`mem://architecture/edge-functions/security-standard`):
- POST only
- JWT verificado (exceto onde explicitamente público)
- RBAC checado via `has_role`
- Validação de input com Zod
- Proteção SSRF em qualquer fetch externo
- Logs estruturados, sem secrets em stdout

---

## 7. UI / Design System

- `lucide-react` exclusivo, **6px de border-radius** fixo, sem sombras decorativas — usar paleta cinza Black Haze.
- **Dialogs sempre, Drawers nunca.**
- Tokens HSL em `index.css` + `tailwind.config.ts`. Nunca cor hardcoded em componente.
- Inputs monetários em centavos.
- Status em linguagem humana. Veja `mem://business-rules/human-centric-status-language`.
- Animação com função apenas. Veja `mem://documentation/animation-system`.
- Confirmação de exclusão exige digitar nome exato. Veja `mem://ux/safety/deletion-confirmation`.

Veto visual e operacional: `mem://design/anti-ai-ui-rules`.
Modo operacional do agente: `mem://process/editorial-refinement-mandate`.

---

## 8. Auth

- Email + senha **apenas**. Sem Google/GitHub/social.
- Sem auto-confirm — verificação de e-mail obrigatória.
- Sem signup público — somente convite.
- Multi-role com troca de portal via `PortalSwitcher` (sessionStorage).

---

## 9. Não-objetivos

- Nada de billing, planos, paywall.
- Nada de signup público.
- Nada de OAuth social.
- Nada de Drawer/bottom-sheet.
- Nada de gradiente decorativo, glassmorphism, blob, hero de marketing em tela operacional.
- Nada de "AI-ish": pills coloridas, ícone-bolha em gradiente, copy aspiracional.

---

## 10. Referências

- `DESIGN_SYSTEM.md` — tokens e componentes
- `mem://index.md` — índice de memória vivo
- `README.md` — setup

Qualquer divergência entre este documento e o código indica que **este documento precisa ser atualizado** — ele é a fonte de verdade.