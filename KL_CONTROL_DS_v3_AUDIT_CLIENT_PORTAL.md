# KL Control · Auditoria DS v3 — Portal do Cliente

> Diagnóstico tela a tela do portal `/client/*` contra o **DS v3 Enterprise**, o **Anti-AI UI Manifesto** e o padrão consolidado no Painel Interno (`/internal/*`).
> Modo: **Refino editorial + Restruturação maior** (autorizado em 2026-05-05).
> Saída: rubrica 1–5 por eixo (Tokens · Densidade · Copy · Estados · Anti-AI · Paridade c/ Interno) + plano de execução.
> **Não há código alterado neste documento — é o blueprint que vai guiar as PRs subsequentes.**

---

## 0. Sintomas estruturais (válidos para todo o portal)

| # | Sintoma | Evidência | Veredito |
|---|---------|-----------|----------|
| S1 | **Inline-styles em massa** misturando `style={{ padding: '18px 24px 14px' }}` com classes Tailwind | `DashboardActivityFeed.tsx` (18×), `DashboardProjectSpotlight.tsx` (31×), `DashboardQuickAccess.tsx` (10×), `ClientDashboard.tsx` (14×), `ClientLayout.tsx` (18×) | Anti-padrão crítico. Quebra a regra "tokens, não estilos". Internal não faz isso. |
| S2 | **Tipografia de título inconsistente.** Cliente usa `text-xl font-display` em algumas telas e `text-[15px]` em outras. Internal padronizou `text-[15px] font-semibold tracking-tight`. | Dashboard/Projects/Documents → `text-xl`; Team/Calls/Timeline/Profile → `text-[15px]` | Quebra paridade com Internal. |
| S3 | **Hero inflado no Dashboard/Project Detail.** Spotlight com number `28px`, padding `24px 28px 20px`, footer com `bg-secondary/50`, gradient-like surfaces. | `DashboardProjectSpotlight.tsx` linhas 105–171 | Veta-AI UI: hero inflado. |
| S4 | **Pill/glass tokens proibidos.** `bg-status-warning/12 border-status-warning/30`, `bg-primary/[0.03]`, "shadow-sm" em segmented control. | `ClientApprovalsPage.tsx` `KpiPill`, `SegmentedStatus`; `DashboardQuickAccess.tsx` urgent state. | Veta-AI UI: glassmorphism gratuito + pills decorativas. |
| S5 | **Drawer/Sheet ainda em uso** para edição de perfil. | `ProfileEditDrawer.tsx` usa `Sheet` | Viola regra Core: "ALWAYS use Dialogs". |
| S6 | **Status genéricos / iconografia decorativa.** `KpiPill "Pendentes/Aprovadas/Reprovadas"` com ícone+cor antes do número; "✓"/"✗" em toasts. | ClientApprovalsPage 175–178, 141–142 | Status humano sim, mas decoração desnecessária (anti-AI). |
| S7 | **Headers ESCONDIDOS atrás de Collapsible** dentro de ProjectDetail (Checklist, Atualizações). | `ClientProjectDetail.tsx` 168–221 | UX: dado primário escondido por padrão. |
| S8 | **QuickAccess com KPI de 0** (Chamadas/Equipe/Documentos sempre 0). Number gigante 24px sem dado real. | `DashboardQuickAccess.tsx` 105–110 | UX/Anti-AI: hero falso. |
| S9 | **Quick Access ocupa linha gigante** com 5–6 chips full-width antes do conteúdo de fato. | `ClientDashboard.tsx` zonas 1→2→2.5→3→4→5 | UX: hierarquia diluída. |
| S10 | **ClientSettings = redirect** para Profile. Rota fantasma. | `ClientSettings.tsx` 5 linhas | Limpar. |
| S11 | **Inputs `h-9` e `h-8` misturados** sem critério. DS v3: `h-9` forms, `h-8` toolbars. | Documents (`h-9`), Team/Calls (`h-8`) | Padronizar pela regra. |

---

## 1. Diagnóstico por tela

Rubrica: 1 (péssimo) → 5 (canônico). Mínimo para PR: **4/5**.

### 1.1 `/client/dashboard` — Resumo

| Eixo | Nota | Observação |
|------|------|------------|
| Tokens | 2 | 14 inline styles, `bg-secondary/50`, `bg-primary/[0.03]`. |
| Densidade | 2 | 5 zonas verticais empilhadas; spotlight com 28px number; QuickAccess inflado. |
| Copy | 3 | "Olá, {nome}" ok; subtítulo bom; mas "Localização das Obras"/"Timeline das Obras" duplicam. |
| Estados | 3 | Empty do feed bom; falta loading inline; spotlight não tem fallback "sem etapa em andamento". |
| Anti-AI | 1 | Hero inflado, ícones decorativos, sparkline sem dado real. |
| Paridade Interno | 2 | Internal Dashboard (`InternalDashboard.tsx`) é denso, multi-coluna, KPI strip seca. Cliente é hero-driven. |

**Plano:**
1. Header: padronizar `text-[15px] font-semibold tracking-tight` + sub-line `font-mono-data text-[12px]` (espelho do Internal).
2. Eliminar `DashboardQuickAccess` na forma atual; substituir por **toolbar contextual** com 1 ação primária (revisar aprovações se houver) + 3 atalhos secundários textuais (Cronograma · Documentos · Chamadas).
3. **Spotlight**: remover number 28px → KPI strip de 4 chips (`h-14`) similar ao InternalProjects: Progresso · Etapa atual · Prazo · Próx. marco.
4. Mapa: virar `<details>` colapsável por padrão, abre on demand.
5. Mini-Gantt direto após spotlight (substitui zona 5 e elimina divisor extra).
6. Activity Feed: 1px border, sem `bg-secondary/50` no header, ícones em cinza neutro (não verde/azul tonalizados).
7. **Eliminar todos os inline styles**, migrar para classes utilitárias.

### 1.2 `/client/projects` — Minhas Obras

| Eixo | Nota | Observação |
|------|------|------------|
| Tokens | 4 | Quase limpo. |
| Densidade | 4 | KPI strip + filtros + grid. Bom ritmo. |
| Copy | 4 | "Em andamento", "Atenção", "Pendências" — humano. |
| Estados | 4 | Empty + filtro vazio diferenciados. |
| Anti-AI | 3 | `font-display text-xl` no header; sparkline sem fonte real; gantt collapse decorativo. |
| Paridade Interno | 3 | Internal usa table densa; cliente usa cards. Justificável (cliente vê poucas obras), mas toolbar deveria espelhar `InternalProjects` (tabs+search inline numa pill `bg-card`). |

**Plano:**
1. Header → `text-[15px] font-semibold tracking-tight` + linha de meta seca (igual InternalProjects).
2. KPI strip: trocar `useCountUp` (animação decorativa) por número estático `font-mono-data tabular-nums`. Manter sparkline só se vier de série temporal real (caso contrário, remover).
3. Toolbar: encapsular busca+tabs no padrão `rounded-[6px] border border-border bg-card px-2 py-1.5` (igual `InternalProjects.tsx:112`).
4. Card `ClientProjectCompactCard` (será auditado em sub-PR; preserva).
5. Botão "Cronograma" colapsável: ok manter, mas remover `active:scale` em todos os botões da tela (anti-AI: micro-interações decorativas).

### 1.3 `/client/projects/:id` — Detalhe

| Eixo | Nota | Observação |
|------|------|------------|
| Tokens | 3 | Hero usa `panel`; ok. Tabs usam `bg-primary/8`, `bg-primary/12` (proibido tom decorativo). |
| Densidade | 2 | Hero + Mapa + Checklist (collapse) + Atualizações (collapse) + Tabs com 4 conteúdos. Tudo em coluna única infinita. |
| Copy | 4 | OK. |
| Estados | 3 | Tabs com badge `rounded-full bg-destructive` (proibido — usar dot 6px). |
| Anti-AI | 2 | Tab ativo com `bg-primary/8 font-semibold shadow-none` (efeito glass). Ícone com `bg-primary/12` em rounded box. |
| Paridade Interno | 2 | `InternalProjectDetail` é estruturado por **abas reais** no topo, não accordion. Cliente deveria seguir o mesmo. |

**Plano:**
1. **Reestruturar para layout 2-colunas em ≥lg**: coluna A (sticky 320px) com Hero compactado + KPIs verticais + meta + ações; coluna B (fluid) com Tabs (Documentos | Galeria | Aprovações | Chamadas | Atualizações | Checklist).
2. Remover Collapsibles primários; mover "Checklist" e "Atualizações" para abas próprias.
3. Tabs canônicos: `border-b border-border`, ativo com `border-b-foreground` (igual ProfilePage), sem fundo decorativo.
4. Badge de pendentes: substituir `rounded-full px-1` por `text-status-risk` + dot 1.5h.
5. Mapa em sub-card dentro da coluna A, altura 180px.

### 1.4 `/client/approvals`

| Eixo | Nota | Observação |
|------|------|------------|
| Tokens | 2 | `bg-status-warning/12`, `bg-status-success/12`, `border-status-warning/30` (pill com fundo tonalizado decorativo). |
| Densidade | 4 | Lista com thumb + body + ações é boa. |
| Copy | 4 | "Nada esperando por você" / "Confirmar aprovação" — humano. |
| Estados | 4 | Loading + empty + filtro vazio + just-resolved fade — bem coberto. |
| Anti-AI | 2 | KpiPill (3×) chamativos no topo + segmented control com `shadow-sm` + faixa lateral `before:bg-status-warning` decorativa. |
| Paridade Interno | 3 | Internal não tem aba de aprovações (cliente exclusivo), mas o ritmo deve ser o mesmo do `InternalCosts` (header seco + filter row + table). |

**Plano:**
1. KpiPill → linha textual no header: `12 pendentes · 38 aprovadas · 4 reprovadas` (mesmo padrão do `InternalProjects`).
2. SegmentedStatus → tabs estilo `InternalProjects` (`p-1 bg-muted rounded-[6px]`).
3. Remover faixa lateral `before:bg-status-warning`; usar dot 6px à esquerda do título.
4. Toast com "✓ Aprovação confirmada" → "Aprovação registrada" (sem checkmark unicode).
5. Lightbox dialog: já correto, manter.

### 1.5 `/client/documents`

| Eixo | Nota | Observação |
|------|------|------------|
| Tokens | 4 | Limpo. |
| Densidade | 4 | OK. |
| Copy | 5 | OK. |
| Estados | 4 | Empty + filtro vazio diferenciado. |
| Anti-AI | 3 | `font-display text-xl` no header; `active:scale-[0.97]` decorativo nas tabs. |
| Paridade Interno | 4 | Bom. |

**Plano:** Header padronizado + remover `active:scale` + alinhar height inputs `h-9` (forms) e tabs `h-8`.

### 1.6 `/client/team`

| Eixo | Nota | Observação |
|------|------|------------|
| Tokens | 4 | OK. |
| Densidade | 4 | OK. |
| Copy | 5 | "Ativos na obra · 3" / "Demais profissionais" — excelente. |
| Estados | 4 | OK. |
| Anti-AI | 3 | Avatar com `bg-status-success/10` (tom decorativo); dot online verde. |
| Paridade Interno | 4 | Próximo de `InternalTeam`. |

**Plano:** Avatar neutro `bg-muted text-foreground`; dot online ok manter (informacional). Padronizar height email `h-8`.

### 1.7 `/client/calls`

| Eixo | Nota | Observação |
|------|------|------------|
| Tokens | 4 | OK. |
| Densidade | 4 | OK. |
| Copy | 5 | OK. |
| Estados | 5 | Empty triplo coberto. |
| Anti-AI | 3 | `Tabs` shadcn padrão (sem variação canônica), `Badge` shadcn ainda usado em vez de status humano. |
| Paridade Interno | 4 | OK. |

**Plano:** Substituir `Badge` por dot+text inline; remover ícones nos `TabsTrigger` (decorativo).

### 1.8 `/client/timeline`

| Eixo | Nota | Observação |
|------|------|------------|
| Tokens | 5 | Limpo. |
| Densidade | 5 | Header + Gantt full-width. |
| Copy | 5 | OK. |
| Estados | 4 | Sem empty próprio (delega ao GanttChart). |
| Anti-AI | 5 | Limpo. |
| Paridade Interno | 5 | OK. |

**Plano:** Manter. Apenas mover título mobile para o header sticky.

### 1.9 `/client/profile`

| Eixo | Nota | Observação |
|------|------|------------|
| Tokens | 4 | OK. |
| Densidade | 4 | OK. |
| Copy | 5 | OK. |
| Estados | 4 | OK. |
| Anti-AI | 3 | Tabs custom `border-b-foreground` ok; header subtitle mostra email cru — melhor "perfil pessoal". |
| Paridade Interno | 3 | Internal usa o mesmo padrão. **Mas** o `ProfileEditDrawer` é Sheet (proibido). |

**Plano:**
1. Trocar `ProfileEditDrawer` por `ProfileEditDialog` (renomear arquivo + componente Sheet→Dialog).
2. Subtitle do header: condicional (`profileEmail || 'perfil pessoal'`) está ok; manter.

### 1.10 `/client/settings`

Rota fantasma (5 linhas, redirect). **Plano:** remover do `App.tsx` ou apontar `/client/settings` direto no `ClientLayout` para `/client/profile`. Eliminar arquivo.

---

## 2. Layout/Chrome (`ClientLayout.tsx`)

| Eixo | Nota | Observação |
|------|------|------------|
| Tokens | 2 | 18 inline styles com `rgba(...)` cru no sidebar. Headers com `boxShadow: '0 1px 3px rgba(0,0,0,0.06)'` (sombra para profundidade — proibido). |
| Densidade | 4 | OK. |
| Anti-AI | 2 | Sombra decorativa no header; "Desenvolvido por FCS-STUDIO" no rodapé. |
| Paridade Interno | 3 | Estrutura espelha Internal, mas precisa **mesmo arquivo de estilos**. |

**Plano:**
1. Eliminar todos os `style={{ rgba(...) }}` do sidebar; usar `text-sidebar-foreground/70`, `hover:bg-sidebar-accent`.
2. Remover `boxShadow` do header (regra Core: sem sombras para profundidade).
3. Border do MenuBadge: `bg-status-risk text-background` em vez de RGB cru.
4. Avaliar se "FCS-STUDIO" deve persistir (questionar usuário fora desta auditoria).

---

## 3. Plano de execução (PRs sequenciais)

| PR | Escopo | Risco | Critério de aceite |
|----|--------|-------|---------------------|
| **PR-1** | Layout: sanear `ClientLayout.tsx` (zerar inline-styles, remover sombra, padronizar tokens sidebar). | Baixo | `rg "style=\{\{" src/layouts/ClientLayout.tsx` retorna 0. |
| **PR-2** | Header pattern: alinhar todas as 9 telas a `text-[15px] font-semibold tracking-tight` + meta-line. Remover `font-display text-xl`. | Baixo | Audit visual em 5 rotas; rg `text-xl` em `/client/*` = 0. |
| **PR-3** | Dashboard: reestruturar (eliminar inline-styles, KPI strip, mapa colapsado, remover QuickAccess inflado). | **Alto** | Spotlight sem `style={{}}`; rubrica ≥4/5 em todos os eixos. |
| **PR-4** | ProjectDetail: 2-colunas, abas reais (sem Collapsibles primários), badges em dot. | **Alto** | Tabs ativos sem `bg-primary/8`; rubrica ≥4/5. |
| **PR-5** | Approvals: KpiPill→header textual, segmented→tabs canônicos, sem faixa lateral colorida. | Médio | rg `bg-status-.*\/[0-9]` em ApprovalsPage = 0. |
| **PR-6** | Documents/Team/Calls: pequenos refinos (`active:scale` removido, `Badge` shadcn → dot+text, avatar neutro). | Baixo | Visual + rubrica ≥4/5. |
| **PR-7** | ProfileEditDrawer → ProfileEditDialog (Sheet→Dialog). | Médio | rg `Sheet` em portal cliente = 0. |
| **PR-8** | Cleanup: deletar `ClientSettings.tsx` (rota fantasma); revisar tokens de sombras residuais. | Baixo | Build passa, App.tsx sem rota órfã. |

---

## 4. Decisões pendentes (precisam aval do usuário antes de PR-3 e PR-4)

1. **Dashboard QuickAccess** — remover totalmente, ou manter como toolbar minimalista de 3 atalhos textuais? *(plano atual: remover inflado, virar toolbar)*
2. **ProjectDetail 2-colunas** — aceito o padrão sticky-side (320px) + tabs no main? Ou prefere 1-coluna densificada como hoje? *(plano atual: 2-colunas em ≥lg)*
3. **Mapa no Dashboard** — colapsado por padrão (acordion) ou sumiu de vez (só fica em ProjectDetail)? *(plano atual: colapsado)*
4. **ProjectDetailHero** — cabe redesign para ficar `text-[15px]` no nome + meta-line densa, ou preserva o `text-lg` atual? *(plano atual: densificar)*

---

## 5. Validação final (cada PR)

Antes de fechar cada PR, rodar o checklist `KL_CONTROL_DS_v3_COMPLIANCE_CHECKLIST.md` e:

```
rg -n "style=\{\{" src/pages/client src/layouts/ClientLayout.tsx src/components/client-dashboard src/components/client-project
rg -n "rounded-full|shadow-(sm|md|lg)|bg-primary/[0-9]|bg-status-[a-z]+/[0-9]" src/pages/client src/components/client-dashboard
rg -n "Sheet|Drawer" src/pages/client src/components/profile
rg -n "font-display text-xl" src/pages/client
```

Resultado esperado: **0 ocorrências** em cada comando ao final do ciclo.

---

_Auditoria gerada em 2026-05-05. Próxima ação: aprovar decisões pendentes (§4) → executar PR-1._