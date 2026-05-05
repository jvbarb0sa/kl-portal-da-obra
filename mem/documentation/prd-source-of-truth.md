---
name: PRD as Source of Truth
description: PRD_KL_CONTROL.md (raiz do repo) é a fonte de verdade absoluta para roteamento, domínios funcionais, modelo de dados, edge functions e princípios de produto. Resumo das decisões fundamentais.
type: reference
---

# PRD_KL_CONTROL.md — Fonte de Verdade

Localização: `/PRD_KL_CONTROL.md` (raiz do repositório).

Antes de criar/refatorar rotas, domínios ou edge functions, **consultar o PRD**. Se a realidade divergir, atualizar o PRD junto com o código — ele é a fonte canônica.

## Resumo das decisões registradas

### Identidade
- KL Control System — KL Engenharia Elétrica LTDA
- Ferramenta interna; sem signup público, sem billing, sem trial
- Provisionamento exclusivo por convite

### Arquitetura
- React 18 + Vite 5 + TS 5 + Tailwind v3 + shadcn/ui
- Estado: Zustand hidratado por React Query (mutations otimistas)
- Backend: Lovable Cloud (Postgres + Auth + Storage + Edge Functions Deno + Realtime)
- IA: Lovable AI Gateway (sem API key do usuário)
- Animação: GSAP (intros/scroll), Framer Motion (rotas/dialogs), Tailwind (hover/active)

### Portais
- **Internal** (`/internal/*`) — operação completa
- **Client** (`/client/*`) — espelho com visibilidade controlada
- Multi-role via `PortalSwitcher` (sessionStorage)
- Guard: `ProtectedRoute expectedPortal`

### Auth
- Email + senha apenas — sem OAuth/social
- Sem auto-confirm — verificação obrigatória
- Roles em `user_roles` (jamais em `profiles`); `has_role()` `SECURITY DEFINER`

### Domínios funcionais (referências cruzadas)
- Projetos administrados (admin cria) · auto-completion por etapas · checklist dirige progresso
- Financeiro centralizado em `/internal/costs` e `/internal/projects/:id/financial` · gasto = custos legados + pagamentos · centavos no estado · risk score 4 pilares
- Visibilidade `internal | client` em documents/updates
- Chat com menções via trigger · áudio transcrito por edge function
- Notificações: Push + E-mail
- Relatórios semanais via cron edge function
- KLia (IA) com diagnóstico JSON estruturado

### Edge Functions
`ai-analytics`, `cgu-lookup`, `generate-report`, `invite-user`, `manage-user`, `notify-email`, `send-weekly-reports`, `transcribe-audio` — todas POST + JWT + RBAC + Zod + SSRF guard.

### UI/UX
- `lucide-react` exclusivo · 6px border-radius fixo · sem sombras decorativas · paleta Black Haze
- Dialogs sempre, Drawers nunca
- Status em linguagem humana
- Confirmação de exclusão por digitação exata do nome
- Veto: Anti-AI UI Rules · Modo: Editorial Refinement Mandate

### Não-objetivos
Billing, signup público, OAuth social, drawers, gradientes decorativos, hero de marketing em telas operacionais, copy aspiracional ("smart", "powerful", "Get Started"), ícone-bolha em gradiente.

## Como usar
- Mudou rota? Atualizar seção 3 do PRD.
- Mudou domínio funcional? Atualizar seção 4 + memória correspondente.
- Mudou edge function? Atualizar seção 6.
- Divergência código ↔ PRD = bug de documentação. Corrigir o PRD.
