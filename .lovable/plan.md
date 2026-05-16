
# Auditoria Mobile — Portal do Cliente

Relatório técnico no padrão que um engenheiro de Human Interface da Apple entregaria ao superior antes de aprovar o refino. Cobre **o que está implementado hoje**, **por quê está assim**, **onde quebra** e **o que vamos refinar**. Sem redesign — modo editorial. Desktop e tablet ficam intocados.

---

## 1. Arquitetura mobile atual (o que existe hoje)

### 1.1 Detecção de breakpoint
- Fonte única: `tailwind` `md:` = 768px (`src/hooks/use-mobile.tsx`).
- Mobile = `< 768`, tablet/desktop = `≥ 768`. Não há breakpoint intermediário (sm exclusivo) em uso no portal cliente.

### 1.2 Shell (`src/layouts/ClientLayout.tsx`)
- Sidebar fixo: `hidden ... md:flex` → **sumido no mobile**.
- Header desktop (52px): `hidden ... md:flex` → **sumido no mobile**.
- No lugar: `MobileHeader` (sticky, 48px, sumir ao rolar para baixo) + `MobileBottomNav` (fixed, 60px + safe-area, sumir ao rolar para baixo).
- `<main>` recebe `pb-20 md:pb-0` (80px de respiro para a tab bar).

### 1.3 Header mobile (`src/components/MobileHeader.tsx`)
- Conteúdo: título da seção atual + sino de notificações.
- Comportamento: `useScrollDirection` esconde ao scrollar para baixo, mostra ao scrollar para cima (padrão iOS Safari).

### 1.4 Bottom-nav mobile (`src/components/MobileBottomNav.tsx`)
- 5 itens fixos: **Resumo · Obras · Aprovações · Chamados · Mais**.
- Ícones `lucide-react` 18px, label 10px, item ativo: bg `primary/10` no quadrado de 32×32 + texto `text-primary` + stroke 2.5.
- Hide-on-scroll igual ao header.

### 1.5 Tipografia em vigor no portal mobile
| Token         | Tamanho atual | Onde aparece                  |
|---------------|---------------|-------------------------------|
| Headline H1   | 24–28px       | "Olá, João"                   |
| Section title | 13–14px       | "Sua obra", "Atividade recente" |
| Card title    | 13px          | nome do projeto               |
| Body          | 12px          | descrições                    |
| Meta/caption  | 10–11px       | datas, contadores             |
| Bottom-nav    | 10px          | labels                        |

### 1.6 Spacing tokens em vigor
- Page padding: `p-5` (20px) em mobile, `md:p-8` (32px) em desktop.
- Section gap: `space-y-5` (20px) entre blocos.
- Card padding: `px-4 py-4` ou `px-4 py-3.5`.
- Gap entre título e conteúdo: ~8px (`mt-2`).

---

## 2. Diagnóstico — o que está quebrado

Tudo abaixo foi confirmado por screenshot em 390×844 (iPhone 14) ou leitura direta de código.

### 2.1 Hierarquia colada (queixa #1 do usuário)
- "Sua obra", "Atividade recente", "Cronograma" usam `text-[14px]` direto antes do card, **sem padding superior dedicado** — separação visual depende só de `space-y-5` (20px) entre irmãos. Resultado: título "cola" no card anterior.
- Eyebrow/subtítulo ("sábado, 16 mai · 1 obra ativa") fica a 4px do H1 — denso demais no mobile.

### 2.2 Scroll horizontal proibido encontrado
- `src/pages/client/ClientProjects.tsx:266` — segmented control de filtros com `w-max overflow-x-auto`.
- `src/pages/client/ClientDocuments.tsx:93` — mesma estrutura: `overflow-x-auto` em segmented control.
- `src/pages/client/ClientDashboard.tsx` (chips "Obras · Documentos · Cronograma · Equipe" abaixo do hero) — flex sem wrap, vaza no 390.
**Regra Apple violada:** *Never let the user scroll horizontally to reach a control.*

### 2.3 Touch targets abaixo de 44pt
- Botões `h-7` (28px) e `h-8` (32px) usados em segmented controls e CTAs secundários.
- Ícones do bottom-nav: container 32×32, mas linha clicável tem altura útil ~48 — OK. Já o "X" do close de dialogs e ações inline ficam em 28px.
**Regra Apple HIG:** mínimo **44×44pt** para alvos tocáveis primários.

### 2.4 Fontes pequenas demais
- Body em `text-[12px]` e meta em `text-[11px]` ficam abaixo do **mínimo iOS de 13pt** para texto contínuo, **mínimo 11pt apenas para legendas auxiliares**.
- Bottom-nav label 10px está no limite aceitável (iOS tab bar = 10pt), mas só funciona porque sempre acompanha ícone.

### 2.5 Conteúdo coberto pela bottom-nav
- `<main>` tem `pb-20` (80px). Bottom-nav real = `60 + env(safe-area-inset-bottom)` (≈94px em iPhones com home indicator) → **última seção fica sob a barra** (visível no screenshot do dashboard: "Cronograma" header sob a nav).

### 2.6 Header mobile com hierarquia plana
- Header só mostra título da rota + sino. Sem breadcrumb, sem ação principal contextual (ex.: filtrar, criar). Em /client/projects o usuário não tem onde abrir filtros sem rolar.

### 2.7 Hide-on-scroll dupla cria "flicker" de chrome
- Header e bottom-nav escondem ao mesmo tempo no scroll-down. Em listas longas (Timeline, Documents) o usuário perde âncora visual e a tab bar reaparece com um "jump" de 60px.

### 2.8 Padding lateral irregular
- Páginas internas usam `p-5` (20px). Cards internos do dashboard usam `px-4` (16px). Bottom-nav usa `px-1`. Sem grade lateral consistente.

### 2.9 Inputs e selects pequenos
- Inputs `h-8` / `h-9` ficam pequenos para teclado iOS (alvo recomendado 44pt). Em `/client/documents` busca = `h-8 text-[13px]`.

### 2.10 Ícones inconsistentes
- 14, 16, 18, 20 misturados sem regra clara por contexto (nav vs ação vs decorativo). Sem escala documentada.

### 2.11 Dialogs no mobile
- Dialogs DS v3 abrem como pop-up centralizado (regra do projeto: **nunca drawer**). No mobile isso significa modal que deixa < 16px de margem lateral em formulários longos. Aceito pela regra global, mas o **conteúdo interno** ainda usa padding desktop (`p-6`).

### 2.12 Falta de "safe-area" no topo (notch)
- `MobileHeader` é `sticky top-0` sem `padding-top: env(safe-area-inset-top)`. Em iPhone com Dynamic Island fica colado no chrome do browser.

---

## 3. Manifesto Mobile — regras canônicas (a documentar em `mem://design/mobile-rules`)

### R1 — Grade & spacing
- **Padding lateral da página**: `px-5` (20px) sempre. Cards internos respeitam o mesmo gutter.
- **Gap entre seção e título**: `mt-7` (28px) acima de todo título de seção. Nunca `space-y` único cuidando disso.
- **Gap título → primeiro conteúdo**: `mt-3` (12px).
- **Card interno**: `p-5` (20px) no mobile. Nunca `p-4` para card com mais de 2 linhas de texto.

### R2 — Tipografia mínima (Apple HIG aplicada)
| Papel              | Mobile  | Peso     |
|--------------------|---------|----------|
| Display (saudação) | 26px    | 700      |
| H1 de página       | 22px    | 700      |
| Section eyebrow    | 11px UPPER tracking 0.12em | 600 |
| Card title         | 15px    | 600      |
| Body               | 14px    | 400/500  |
| Meta/timestamp     | 12px    | 500 tabular |
| Tab bar label      | 10px    | 600      |
**Nada abaixo de 12px para texto lido em fluxo.**

### R3 — Touch targets
- Alvo primário: **min 44×44pt**.
- Alvo em lista densa (linhas de tabela): min 40pt com hit-area expandida via `before:absolute inset-0`.
- Bottom-nav: já OK em 60pt.

### R4 — Sem scroll horizontal
- **Proibido `overflow-x-auto` em controles**.
- Segmented controls com >4 itens viram **dropdown** ou **chip wrap** (`flex flex-wrap gap-2`).
- Tabelas viram **cards empilhados** (padrão já existente em `ProjectMobileCard`).

### R5 — Bottom-nav e safe area
- `<main>` deve usar `pb-[calc(60px+env(safe-area-inset-bottom)+24px)]` no mobile (não `pb-20`).
- `MobileHeader` deve usar `pt-[env(safe-area-inset-top)]`.

### R6 — Chrome estável
- **Bottom-nav nunca esconde**. Reference: iOS Mail, Settings, Notes — tab bar é âncora permanente.
- Header pode esconder no scroll-down, mas com `min-translate` para não "saltar" 48px de uma vez (usar opacidade + translate parcial).

### R7 — Ícones por contexto
- Nav primária (bottom-nav, sidebar): **18px**.
- Ação em header/card: **16px**.
- Inline em texto (badge, meta): **14px**.
- Status decorativo grande: **20–24px**.
- Stroke padrão: 1.75; estado ativo: 2.

### R8 — Inputs mobile
- Altura mínima **44px** em inputs, selects, textareas no portal cliente. `h-11` Tailwind.
- Font-size do input ≥ **16px** para evitar zoom automático do iOS Safari.

### R9 — Dialogs no mobile
- Dialog mantém formato pop-up (regra do projeto), mas conteúdo usa **`p-5`** em mobile e **`p-6` ≥md**.
- Botões do footer: `w-full` em mobile, empilhados, primário em cima.

### R10 — Animação mobile
- Page transition: já usa `PageTransition` (fade + 4px translate). Manter.
- Sem parallax, sem hover-only effects. Estados são `active:` (press), não `hover:`.
- Duração padrão: 180–240ms, easing `cubic-bezier(0.16, 1, 0.3, 1)`.

---

## 4. Plano de refino (modo editorial, sem redesign)

Cada item lista **arquivos** + **mudança**. Nada de regredir layout desktop.

### Fase 1 — Fundamentos (1 PR, alto impacto)
1. **`src/index.css`** — adicionar utilitários:
   - `.page-mobile { @apply px-5 pt-6 pb-[calc(60px+env(safe-area-inset-bottom)+24px)] md:p-8 md:pb-8; }`
   - `.section-title-mobile { @apply mt-7 md:mt-0 text-[15px] md:text-[14px] font-semibold text-foreground; }`
   - Variável `--bottom-nav-height: 60px`.
2. **`src/components/MobileHeader.tsx`** — adicionar `pt-[env(safe-area-inset-top)]` + opacity transition em vez de translate puro.
3. **`src/components/MobileBottomNav.tsx`** — **remover hide-on-scroll** (substituir `useScrollDirection` por `hidden = false`); manter shadow superior sutil para separar do conteúdo.
4. **`src/layouts/ClientLayout.tsx`** — `<main>` muda de `pb-20 md:pb-0` para usar variável `--bottom-nav-height`.

### Fase 2 — Eliminar scroll horizontal (1 PR)
5. **`src/pages/client/ClientProjects.tsx`** — segmented control de filtros: trocar `w-max overflow-x-auto` por `flex flex-wrap gap-2` no mobile; em ≥md mantém em linha.
6. **`src/pages/client/ClientDocuments.tsx`** — mesma troca para o segmented de tipos.
7. **`src/pages/client/ClientDashboard.tsx`** — chips de atalho (`Obras · Documentos · Cronograma · Equipe`) viram grade 2×2 no mobile, linha única em ≥md.

### Fase 3 — Tipografia + spacing por página (1 PR)
8. Aplicar **R1 + R2** em:
   - `ClientDashboard.tsx` (hero, "Sua obra", "Atividade recente", "Cronograma")
   - `ClientProjects.tsx`
   - `ClientDocuments.tsx`
   - `ClientTimeline.tsx`
   - `ClientApprovalsPage.tsx`
   - `ClientTickets.tsx`
   - `ClientWeeklySummary.tsx`
9. Subir body de `text-[12px]` para `text-[14px]` apenas em mobile (`text-[14px] md:text-[12px]`) onde o texto é lido em fluxo.
10. Subir meta de `text-[11px]` para `text-[12px]` mobile.

### Fase 4 — Touch targets + inputs (1 PR)
11. Inputs/Selects/Search com classe utilitária nova `.input-mobile` que força `h-11 text-[16px] md:h-9 md:text-[13px]`.
12. Botões inline `h-7`/`h-8` em ações primárias mobile sobem para `h-10` quando estão sozinhos no row.

### Fase 5 — QA visual em device real (não-código)
13. Audit de cada rota cliente nos viewports: 320 (iPhone SE), 375 (iPhone mini), 390 (iPhone 14), 414 (iPhone Plus), 768 (limite tablet).
14. Checklist por rota: sem scroll-X, conteúdo respira da bottom-nav, último item visível, header não cobre primeira linha, todo tap-target ≥ 44.

### Fase 6 — Documentação (1 PR de memória)
15. Criar `mem://design/mobile-rules` com o Manifesto (seção 3 deste plano).
16. Atualizar `mem://index.md` Core com linha: *Mobile: sem scroll-X, body ≥14px, alvo ≥44pt, bottom-nav fixa, safe-area respeitada.*

---

## 5. Não-objetivos (o que NÃO vamos fazer)
- Não tocar em desktop nem tablet — todas as mudanças vêm com classe condicional `md:` resetando ao estado atual.
- Não trocar a navegação (sidebar desktop / bottom-nav mobile permanecem).
- Não introduzir drawers, sheets ou pull-to-refresh.
- Não adicionar gestos novos (swipe-to-archive etc.) — fora do escopo de refino editorial.
- Não mexer em portal interno (`/internal/*`).

---

## 6. Critérios de aceite
- Zero `overflow-x-auto` em controles do portal cliente.
- Nenhum tap target primário < 44px em 390×844.
- Última seção de toda rota visível com 24px de respiro acima da bottom-nav.
- Body text ≥14px no mobile em todas as rotas `/client/*`.
- Header e bottom-nav respeitam `env(safe-area-inset-*)`.
- Rubrica DS v3: ≥ 4/5 em "ritmo, densidade, alinhamento, hierarquia, tipografia" no audit final por screenshot.

---

**Próximo passo:** aprovar o plano para eu executar Fase 1→6 em PRs separados. Posso começar pela Fase 1 (fundamentos) que sozinha já elimina ~60% das queixas visuais.
