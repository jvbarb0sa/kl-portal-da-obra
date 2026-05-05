# KL Control — Design System v3 Enterprise

**Produto:** KL Control System — ferramenta operacional da KL Engenharia Elétrica LTDA  
**Arquivo de origem preservado:** `KL_CONTROL_DESIGN_SYSTEM_v2.md`  
**Objetivo desta versão:** transformar o design system em uma fonte de verdade mais detalhada, auditável e difícil de ser ignorada pelo Lovable.  
**Regra crítica:** esta versão **não altera tokens, fontes, stack, cores, radius ou decisões centrais** do arquivo original. Ela aprofunda regras, uso, governança, exemplos e critérios de aceitação.

---

## Como usar este arquivo no Lovable

Cole este arquivo como referência vinculante do projeto. Sempre que pedir uma tela, componente ou refino, inclua:

```md
Siga obrigatoriamente o arquivo `KL_CONTROL_DESIGN_SYSTEM_v3_ENTERPRISE.md`.
Não invente tokens.
Não crie variantes visuais fora do sistema.
Não altere fonte, cor, radius, shadows ou escala sem justificativa explícita.
Antes de implementar, diga quais tokens e componentes existentes serão usados.
Depois de implementar, revise se algo saiu do design system.
```

### Regra anti-desvio

Se o Lovable gerar um botão, card, badge, input, modal, tabela, sidebar item, toast, menu ou chat bubble fora das regras abaixo, a saída deve ser considerada inválida e refeita.

---

## Mapa de maturidade deste Design System

| Camada | O que controla | Resultado esperado |
|---|---|---|
| Tokens | cor, superfície, texto, borda, raio, sombra, spacing | consistência visual |
| Componentes | Button, Input, Table, Dialog, Badge, Sidebar etc. | consistência funcional |
| Padrões | empty states, loading, feedback, filtros, busca | consistência de experiência |
| Domínio | projeto, custo, aprovação, chat, cliente/interno | consistência de produto |
| Governança Lovable | prompts, veto, auditoria, checklist | impede improviso de IA |

---

## Decisão-mãe preservada

O KL Control deve parecer:

```txt
software operacional premium
ferramenta interna real
sistema de engenharia usado todo dia
produto sério, denso e confiável
```

O KL Control não deve parecer:

```txt
template admin
landing page
startup AI clichê
mockup de Behance
SaaS genérico
interface decorativa
```

---

# Fonte preservada — KL Control Design System v2

**Produto:** KL Control System — ferramenta interna da KL Engenharia Elétrica LTDA
**Stack:** React 18 · Vite 5 · Tailwind v3 · TypeScript 5 · shadcn/ui · lucide-react · Radix
**Fontes da verdade no código:** `src/index.css`, `tailwind.config.ts`, `src/components/ui/*`
**Referências visuais:** Linear, Vercel, Notion, Stripe Dashboard, Height, Raycast

---

# Índice
1. Princípios
2. Identidade & escopo
3. Tokens — Cor (light)
4. Tokens — Cor (dark)
5. Tipografia
6. Espaçamento, raio, base
7. Layout & elevação (surfaces)
8. Iconografia
9. Componentes — regras canônicas
10. Estados interativos
11. Motion
12. Z-index (escala única)
13. Acessibilidade
14. Linguagem & copy
15. Anti-AI (veto permanente)
16. Processo (Refino Editorial + Lovable Ultra)
17. Backend & segurança que afetam UI
18. Regras de domínio que viram UI
19. Critérios de rejeição
20. Gaps reconhecidos

---

## 1. Princípios

1. Software premium, silencioso, operacional — não landing, não admin theme, não concept shot.
2. **Subtração antes de adição.** Refinar o MVP, não redesenhar.
3. Densidade funcional > respiro decorativo.
4. Clareza > espetáculo. Estrutura > efeito. Precisão > decoração. Consistência > gimmick.
5. Veto Anti-AI permanente — se parecer template/IA/Behance, refazer.

---

## 2. Identidade & escopo

- Ferramenta **interna**. Sem cadastro público, sem billing, sem marketing in-app.
- **Auth:** estritamente Email/Password. Sem OAuth/Social.
- Multi-role com `PortalSwitcher` (sessionStorage).
- Backend: Lovable Cloud (Supabase) com RLS em todas as tabelas sensíveis.

---

## 3. Tokens — Cor (Light Mode)

> Todas as cores em **HSL**, declaradas em `src/index.css :root` e mapeadas em `tailwind.config.ts`.

### 3.1 Black Haze (escala neutra curada)
| Token | HSL | Uso |
|---|---|---|
| `--black-haze-50` | `210 24% 99%` | quase-branco, fundos altíssimos |
| `--black-haze-100` | `210 18% 98%` | **background base** |
| `--black-haze-200` | `214 14% 94%` | surface inset, divisórias suaves |
| `--black-haze-300` | `216 11% 88%` | borders default |
| `--black-haze-400` | `218 10% 74%` | placeholders, ícones inativos |
| `--black-haze-500` | `220 9% 54%` | texto terciário |
| `--black-haze-600` | `221 10% 40%` | texto secundário |
| `--black-haze-700` | `222 12% 28%` | títulos secundários |
| `--black-haze-800` | `222 14% 21%` | títulos |
| `--black-haze-900` | `222 18% 16%` | foreground forte |
| `--black-haze-950` | `222 22% 12%` | **foreground máximo** |

### 3.2 Surfaces (hierarquia sem sombra)
| Token | HSL | Função |
|---|---|---|
| `--background` | `210 18% 98%` | shell |
| `--surface-1` | `0 0% 100%` | cartão padrão |
| `--surface-2` | `210 20% 99%` | popover, raised |
| `--surface-3` | `210 16% 96%` | inset, input dentro de panel |
| `--surface-raised` | `210 22% 99.4%` | elevação sutil |
| `--surface-inset` | `214 14% 94%` | preencher vazios densos |
| `--card` | `0 0% 100%` | cartão |
| `--popover` | `210 20% 99%` | popover |
| `--secondary` | `210 14% 96%` | botão secundário, header de tabela |
| `--muted` | `210 14% 95%` | superfícies passivas |
| `--accent` | `210 16% 96%` | hover de linha/menu |

### 3.3 Texto
| Token | HSL |
|---|---|
| `--foreground` | `222 22% 12%` |
| `--text-primary` | `222 22% 12%` |
| `--text-secondary` | `220 11% 30%` |
| `--text-tertiary` | `220 8% 42%` |
| `--text-disabled` | `220 7% 46%` |
| `--muted-foreground` | `220 8% 42%` |

### 3.4 Marca / Interativo
| Token | HSL | Uso |
|---|---|---|
| `--primary` | `14 84% 45%` | **laranja KL** — uso parcimonioso |
| `--primary-foreground` | `0 0% 100%` | texto sobre primary |
| `--primary-hover` | `14 84% 41%` | hover de CTA principal |
| `--primary-active` | `14 84% 38%` | active de CTA principal |
| `--primary-muted` | `14 92% 95%` | fundo de badge primário |
| `--primary-muted-foreground` | `18 72% 28%` | texto sobre primary-muted |
| `--ring` | `14 84% 45%` | focus visível |
| `--ring-offset` | `210 18% 98%` | offset do ring |

### 3.5 Bordas
| Token | HSL |
|---|---|
| `--border-subtle` | `214 12% 92%` |
| `--border` / `--border-default` | `214 11% 88%` |
| `--border-strong` | `14 84% 45%` (= primary) |
| `--input` | `214 11% 84%` |
| `--hairline` | `214 10% 90%` |

### 3.6 Status semânticos
| Token | HSL | Significado humano |
|---|---|---|
| `--status-active` / `--status-success` | `158 48% 28%` | em andamento / ok |
| `--status-cooling` | `36 58% 38%` | esfriando, atenção branda |
| `--status-risk` | `18 80% 44%` | risco operacional |
| `--status-warning` | `30 78% 34%` | aviso |
| `--status-error` / `--destructive` | `2 72% 48%` | erro / destrutivo |
| `--status-lost` | `2 68% 44%` | perdido |
| `--status-info` | `212 80% 42%` | info |

### 3.7 Charts
| Token | HSL |
|---|---|
| `--chart-1` | `14 84% 45%` (primary) |
| `--chart-2` | `212 80% 42%` |
| `--chart-3` | `222 24% 32%` |
| `--chart-4` | `198 42% 42%` |
| `--chart-5` | `158 38% 32%` |
| `--chart-axis` | `220 9% 50%` |
| `--chart-grid` | `214 12% 91%` |

### 3.8 Sidebar (navy legacy KL)
| Token | HSL |
|---|---|
| `--sidebar-background` | `220 45% 15%` |
| `--sidebar-foreground` | `214 14% 82%` |
| `--sidebar-primary` | `14 84% 55%` |
| `--sidebar-accent` | `220 38% 24%` |
| `--sidebar-border` | `220 40% 20%` |
| `--sidebar-hover` | `220 40% 20%` |
| `--sidebar-active` | `220 38% 24%` |
| `--navy` | `220 45% 15%` |
| `--navy-hover` | `220 40% 20%` |
| `--navy-active` | `220 38% 24%` |
| `--navy-light` | `220 36% 28%` |

### 3.9 Suporte
| Token | HSL |
|---|---|
| `--overlay` | `222 22% 12%` (modal backdrop) |
| `--code-background` | `220 18% 97%` |
| `--code-border` | `214 12% 90%` |
| `--table-header` | `210 20% 99%` |
| `--table-row-hover` | `210 16% 96%` |
| `--selection` | `14 84% 45%` |

### 3.10 Sombras (apenas para focus/popover/dialog — nunca para "estilo")
| Token | Valor |
|---|---|
| `--shadow-card` | `0 0 0 1px hsla(214,11%,88%,.88), 0 1px 2px hsla(222,22%,12%,.025)` |
| `--shadow-card-hover` | `0 0 0 1px hsla(214,11%,84%,.96), 0 6px 18px hsla(222,22%,12%,.05)` |
| `--shadow-popover` | `0 0 0 1px hsla(214,11%,88%,.92), 0 10px 28px hsla(222,22%,12%,.08)` |
| `--shadow-dialog` | `0 0 0 1px hsla(214,11%,88%,.94), 0 18px 52px hsla(222,22%,12%,.12)` |

> Regra: **profundidade vem da borda + superfície**. Sombras só existem como anel de 1px + halo discreto em popover/dialog.

---

## 4. Tokens — Cor (Dark Mode)

| Token | HSL |
|---|---|
| `--background` | `220 10% 5%` |
| `--surface-1` | `220 9% 8%` |
| `--surface-2` | `220 8% 11%` |
| `--surface-3` | `220 8% 14%` |
| `--card` | `220 9% 8%` |
| `--popover` | `220 8% 11%` |
| `--foreground` | `210 10% 88%` |
| `--text-secondary` | `214 8% 74%` |
| `--text-tertiary` / `--muted-foreground` | `215 7% 60%` |
| `--text-disabled` | `215 6% 52%` |
| `--primary` | `8 72% 62%` |
| `--primary-foreground` | `220 15% 8%` |
| `--primary-muted` | `8 48% 18%` |
| `--ring` | `8 72% 62%` |
| `--border-subtle` | `220 7% 13%` |
| `--border` | `220 7% 17%` |
| `--input` | `220 8% 14%` |
| `--destructive` | `2 72% 56%` |
| `--status-active`/`success` | `152 46% 52%` |
| `--status-cooling` | `42 54% 56%` |
| `--status-risk` | `14 82% 58%` |
| `--status-warning` | `38 84% 58%` |
| `--status-info` | `212 74% 60%` |
| `--sidebar-background` | `220 12% 4%` |

Tabela em dark tem variáveis próprias: `--table-row 220 8% 8%`, `--table-row-alt 220 8% 9%`, `--table-row-hover 220 8% 12%`, `--table-row-selected 8 48% 18%`.

---

## 5. Tipografia

### 5.1 Famílias
- `--font-display`: `'Inter', system-ui, sans-serif`
- `--font-mono`:    `'Inter', ui-monospace, monospace`

> Família única (Inter). `font-mono-data` aplica `font-variant-numeric: tabular-nums` sobre Inter para alinhar dígitos. Sem display fonts decorativas.

### 5.2 Escala (rem-based, root = 14px)
| Uso | Tamanho | Peso | Letter-spacing | Line-height |
|---|---|---|---|---|
| Page title (`.page-title`) | 22px | 600 | -0.4px | 1.2 |
| Page subtitle (`.page-subtitle`) | 13px | 400 | — | 1.4 |
| H2 / Section title | 16–18px | 600 | -0.2px | 1.3 |
| Body | 13–14px | 400 | 0 | 1.5 |
| Small / dense | 12px | 400 | 0 | 1.4 |
| Section label (`.section-label`) | 11px | 600 | 0.08em (uppercase) | 1.2 |
| Table header | 11px | 600 | 0.06em (uppercase) | 1.2 |
| Number/data | herda | herda | tabular-nums | herda |

### 5.3 Regras
- Títulos comedidos em tela operacional (≤16–18px).
- Pesos contidos. Sem `font-bold` em texto corrido.
- Sem contraste brutal entre primário e secundário.
- Estilo editorial só onde a tarefa é leitura (ex.: relatório).

---

## 6. Espaçamento, raio, base

- **Root font-size:** 14px (`html { font-size: 14px }`).
- **Escala de spacing:** Tailwind default (4px step). Preferir `1, 1.5, 2, 2.5, 3, 4, 6, 8, 10, 12`.
- **Border-radius:** **6px único** (`--radius`). Tailwind: `rounded-sm = 2px`, `rounded-md = 4px`, `rounded-lg = 6px`. Use `rounded-[6px]` ou `rounded-lg`.
- **Container:** centralizado, padding `2rem`, breakpoint `2xl: 1400px`.
- **Hairline padrão:** 1px sólido em `hsl(var(--border))`.

---

## 7. Layout & elevação

### 7.1 Surfaces (classes utilitárias)
| Classe | Função |
|---|---|
| `.panel` | Cartão padrão (border + shadow-card sutil). |
| `.surface-hero` | Bloco de identidade no topo de página. |
| `.surface-primary` | Bloco dominante de conteúdo. |
| `.surface-support` | Bloco secundário/compacto. |
| `.surface-stream` | Itens de lista/timeline (sem sombra). |
| `.elevated-1/2/3` | Hierarquia de elevação (dialog usa `elevated-3`). |
| `.glass` / `.glass-strong` | Backdrop-blur — uso restrito a overlays. |

### 7.2 Regras
- Sem hero de marketing em tela de produto.
- Cards com critério: "tudo virou card = nada é card".
- Bordas leves > bordas pesadas.
- Sem `shadow-2xl` decorativo em nada.

---

## 8. Iconografia

- **Biblioteca única:** `lucide-react`. Nada de FontAwesome, Material, Heroicons.
- Tamanhos canônicos: **14px (h-3.5)**, **16px (h-4)**, **18px (h-4.5)**, **20px (h-5)**.
- Padrão em botão de toolbar: 16px.
- Stroke padrão da lib (1.5–2). Não customizar.
- Nunca ícone grande "para preencher".

---

## 9. Componentes — regras canônicas

### 9.1 Button (`src/components/ui/button.tsx`)
**Variantes shadcn vigentes:**
- `default` — `bg-primary text-primary-foreground` (laranja KL).
- `destructive` — `bg-destructive text-destructive-foreground`.
- `outline` — borda + fundo transparente.
- `secondary` — `bg-secondary` muted.
- `ghost` — sem fundo, só hover.
- `link` — sublinhado on hover.

**Tamanhos shadcn:**
- `default` h-9 px-4 (36px).
- `sm` h-8 px-3 (32px).
- `lg` h-10 px-6 (40px).
- `icon` size-9 (36×36).

**Hierarquia operacional KL (regra de uso):**
- **Primário sólido preto** (`bg-foreground text-background`) — ação principal de ferramenta.
- **Primário laranja** (`variant=default`) — apenas para CTA crítico (Aprovar, Salvar definitivo).
- **Secundário** — `variant=secondary`.
- **Terciário** — `variant=ghost`.
- **Destrutivo** — `variant=destructive`, sempre com confirmação.

**Segmented control / view switcher:**
- Container: `inline-flex items-center gap-1 p-1 h-9 bg-muted border border-border rounded-[6px]`.
- Item: `h-7 px-3.5 text-[13px] font-medium rounded-[6px]`.
- Ativo: `bg-foreground text-background`.
- Inativo: `text-muted-foreground hover:text-foreground`.
- Ícone: `h-4 w-4` à esquerda do label.

**CTA copy:** literal e funcional. "Ver projetos", "Aprovar", "Excluir". Nunca "Explore", "Get Started", "Unlock".

### 9.2 Dialog
- **Sempre Dialog. Drawers (bottom-sheet) PROIBIDOS.**
- Elevação via `--shadow-dialog` (anel + halo discreto).
- Largura contida; conteúdo denso.
- Fechamento previsível: ESC + click fora + X.

### 9.3 Inputs
- Presença real, nunca transparente fantasma.
- Dentro de `.panel`: `bg-surface-3` + `inset 0 1px 0 hsla(0,0%,100%,.65)` + `border-input`.
- Foco: borda muda para `--primary`.
- **Monetários:** estado em **centavos** (`digits / 100`) — evita loops de formatação.
- Validação inline, sóbria.

### 9.4 Tabela (estilizada globalmente em `index.css`)
- Header: `bg-secondary`, `text-[11px]`, `uppercase`, `tracking-[0.06em]`, `text-muted-foreground`, padding `10px 16px`, border-bottom `1px`.
- Body: `text-[13px]`, padding `12px 16px`, border-bottom `1px hsl(var(--border)/.5)`.
- Hover: `bg-accent/.5`.
- Números à direita com `font-mono-data`.
- Densa e legível. Nunca "planilha crua".

### 9.5 Sidebar
- Item ativo: `bg-sidebar-active` + `inset 2px 0 0 var(--sidebar-primary)` (barra lateral).
- Item hover: `bg-sidebar-hover`.

### 9.6 Code block
- `bg-code-background`, `border-code-border`, fonte mono.

### 9.7 Confirmação destrutiva
- Deleções **exigem digitação do nome exato** da entidade.

---

## 10. Estados interativos

Definidos globalmente para `button, a, input, textarea, select, [role="button"], [role="tab"], [role="menuitem"]`:

```css
transition: background-color .15s ease,
            color .12s ease,
            border-color .15s ease,
            box-shadow .2s ease,
            opacity .15s ease,
            transform .15s ease;
```

**Focus visível (global):**
```css
:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px hsl(var(--ring) / .35);
  border-radius: inherit;
}
```

**Selection:** `bg: primary/.15`, `color: foreground`.

**Scrollbar:** 5px (light) / 10px (dark), thumb = `border` token.

Hover/focus/active/selected — claros, discretos, **consistentes em todo o sistema**. Sem variação por tela.

---

## 11. Motion

| Biblioteca | Uso |
|---|---|
| **GSAP** | Intros e scroll |
| **Framer Motion** | Transições de rota e Dialogs |
| **Tailwind / CSS** | Hover / active / fade-in curto |

**Keyframes registrados:**
- `accordion-down` / `accordion-up` — 150ms ease-out.
- `fade-in` — `translateY(10px) → 0`, 150ms ease-out.
- `fade-out-down` — inverso, 200ms ease-in.
- `shake` — feedback de erro, 500ms.

**Regras:**
- Animação **só com função** (feedback, transição de estado, orientação).
- Entrance animation rara e curta (≤200ms).
- Microinteração discreta. Nunca chamativa.
- Sem scale/spring decorativo em hero ou cards.

---

## 12. Z-index (escala única)

> Use **somente** estes tokens. Nunca `z-50` ou `z-[100]` arbitrário.

| Token | Valor | Uso |
|---|---|---|
| `base` | 0 | conteúdo padrão |
| `map` | 0 | Leaflet/maps confinados |
| `sticky` | 20 | headers sticky de seção |
| `nav` | 30 | MobileHeader / MobileBottomNav |
| `overlay` | 50 | backdrop de Dialog/AlertDialog/Sheet |
| `modal` | 60 | conteúdo de Dialog/AlertDialog/Sheet |
| `dropdown` | 70 | tooltip/popover/select **dentro** de modal |
| `toast` | 80 | toasts/notificações |
| `tour` | 90 | onboarding/tour, sempre acima |

> `dropdown` fica **acima** de `modal` para que Select/Popover/Tooltip dentro de Dialog (via Radix Portal) renderizem corretamente.

---

## 13. Acessibilidade

- Contraste mínimo WCAG AA (4.5:1 texto, 3:1 ícone/UI).
- Focus visible obrigatório (ring 3px / opacity .35).
- Todo controle interativo com `aria-*` adequado (`aria-pressed`, `aria-expanded`, `aria-label`).
- `:focus-visible` global; sem `outline: none` órfão.
- Hit-area mínima 32×32px em mobile.
- `prefers-reduced-motion` respeitado pelos componentes Radix nativos (manter padrão).
- Texto alt em imagens, `<label>` em inputs, `<th scope>` em tabelas.

---

## 14. Linguagem & copy

**Status (linguagem humana — obrigatório):** `active`, `cooling`, `risk`, `completed`, `overdue`. Nunca "Active" genérico.

**CTA:** literal e funcional. "Aprovar", "Excluir", "Ver projetos".

**Banido:** "smart", "powerful", "transform", "unlock", "next-gen", "Get Started", "Explore".

**Microcopy:** resolve, não enfeita. Zero frase vazia para preencher tela.

**Datas:** formato brasileiro (`dd/MM/yyyy`, `HH:mm`).
**Moeda:** BRL (`R$ 1.234,56`).
**Números:** ponto como separador de milhar, vírgula como decimal.

---

## 15. Anti-AI (veto permanente)

### Proibido
Gradientes roxo/pink/violet · glow · blobs · orbs · halos · bokeh · glassmorphism gratuito · neon · blur decorativo · grids "limpos" de template · ícone-bolha em gradiente · barras cromáticas decorativas · pills arredondados em tudo · ícones grandes "para preencher" · copy aspiracional · sombras tipo Bootstrap · hero de startup AI · cards repetidos sem ritmo.

### Exigido
Sobriedade · densidade funcional madura · hierarquia sutil · cor com intenção · clareza em 3 segundos · escaneabilidade em 3–5 segundos.

### 7 perguntas de veto (auto-check)
1. Software real ou template?
2. Uso diário ou screenshot?
3. Excesso de cards / glow / blur / gradiente / pill?
4. Cor ajuda hierarquia ou só decora?
5. Clara em poucos segundos?
6. Fluxo mais eficiente ou só mais "bonito"?
7. Transmite confiança, precisão e maturidade?

**Qualquer resposta fraca = refaz.**

### 6 dimensões de qualidade
Percepção de valor · Clareza operacional · Confiança · Ritmo visual · Densidade útil · Autenticidade de produto.

### Teste do uso real
A tela deve suportar **rotina, repetição, análise e decisão** de um operador que abre 40 vezes por dia.

---

## 16. Processo

### Modo Refino Editorial
- Não redesenhar livremente.
- Atuar como **editor**.
- Subtração antes de adição.
- Preservar arquitetura, fluxos e componentes válidos.

### Lovable System Ultra (mandato supremo)
1. Diagnóstico tela a tela.
2. Plano explícito.
3. Execução conservadora.
4. Revisão adversarial.
5. **Rubrica mínima 4/5.**

### Documentos vinculantes
- `KL_CONTROL_LOVABLE_SYSTEM_ULTRA.md` (raiz) — mandato supremo.
- `PRD_KL_CONTROL.md` (raiz) — fonte de verdade de rotas/schema/edge functions.

---

## 17. Backend & segurança que afetam UI

- **Edge Functions:** POST + JWT + RBAC + Zod + SSRF check. Sem exceção.
- **RLS:** todas as tabelas sensíveis. Roles em tabela separada (`user_roles` + `has_role()` `SECURITY DEFINER`). **Nunca** roles em `profiles`.
- **Visibilidade:** flags `internal` vs `client` em documentos e updates.
- **Auditoria:** logs em ações sensíveis (deleções, banimentos, mudanças financeiras).
- **Confirmação destrutiva:** digitação do nome exato.
- **AI Gateway:** Lovable AI (sem API key do usuário). Default `google/gemini-3-flash-preview` rápido; `google/gemini-2.5-pro` reasoning pesado.

---

## 18. Regras de domínio que viram regra de UI

- **Custos:** entrada centralizada **apenas no Painel Financeiro**.
- **Gastos:** `spent = legacy_costs + payments`.
- **Risk Score:** 4 pilares (físico-financeiro, prazo, qualidade, equipe).
- **Stages:** progresso atrelado à conclusão de checklist.
- **Auto-completion:** projeto completa quando todos os stages chegam a 100%.
- **Workload:** alerta quando membro tem >4 stages ativos.
- **Installments:** status derivado + override manual.
- **Onboarding cliente:** validação BrasilAPI + CGU.
- **Notificações:** Push + E-mail.
- **Chat:** menções `@user` via trigger DB; `/resumo` via edge function (Lovable AI).

---

## 19. Critérios de rejeição (descarta e refaz)

- Template pronto.
- Tela com cara de marketing.
- Startup AI clichê.
- Mockup de portfólio.
- Bonita no print, fraca no uso.
- Vazia ou decorada demais.
- Genérica ou chamativa demais.
- Sem densidade real de produto.

---

## 20. Gaps reconhecidos (a fechar como `mem://design/*`)

- [ ] **`buttons`** — hierarquia formal, alturas por contexto (toolbar/form/table-row), segmented control, loading state, uso de ícone.
- [ ] **`forms`** — espaçamento de labels, helper text, erro inline, agrupamento de campos.
- [ ] **`tables`** — densidade canônica, paginação, empty state, loading skeleton.
- [ ] **`empty-states`** — voz, ilustração (proibida?), CTA.
- [ ] **`toasts-feedback`** — duração, posição, hierarquia de severidade.
- [ ] **`badges-pills`** — quando usar, paleta semântica, anatomia.
- [ ] **`charts`** — uso dos chart-1..5, eixos, legendas, tooltips.

---

**Regra final:** em qualquer conflito entre *parecer moderno* e *parecer produto sério* → **produto sério, sempre.**


---

# 21. Governança: como impedir o Lovable de sair do Design System

## 21.1 Regra de fonte única

O Lovable deve tratar este arquivo como **fonte de verdade visual**.

Ele não pode criar:

- novo laranja;
- novo navy;
- novo cinza;
- nova fonte;
- novo radius;
- nova sombra;
- nova escala de botão;
- novo estilo de card;
- novo padrão de badge;
- nova linguagem de empty state;
- novo componente visual sem mapear para um componente existente.

Se precisar de algo novo, deve primeiro classificar:

```txt
1. É variação de componente existente?
2. É estado de componente existente?
3. É padrão de domínio?
4. É exceção justificada?
```

Se não couber em uma dessas opções, não criar.

## 21.2 Protocolo obrigatório antes de qualquer geração

Antes de gerar uma tela, o Lovable deve responder internamente:

```txt
Quais componentes do design system serão usados?
Quais tokens serão usados?
Quais padrões de layout serão usados?
Quais estados precisam existir?
Quais exceções existem?
O que não pode ser inventado?
```

## 21.3 Protocolo obrigatório depois de gerar

Depois de gerar, revisar:

```txt
Existe algum botão fora da hierarquia?
Existe algum card decorativo?
Existe alguma cor hardcoded?
Existe algum radius fora de 6px?
Existe sombra decorativa?
Existe texto genérico?
Existe componente duplicado?
Existe UI com cara de template?
Existe algo que deveria ser shadcn e virou div custom?
```

Qualquer resposta “sim” exige correção.

---

# 22. Sistema de decisão visual

## 22.1 Hierarquia visual oficial

A UI deve sempre ser lida nesta ordem:

```txt
1. Onde estou?
2. O que importa agora?
3. O que preciso decidir/fazer?
4. Qual informação dá suporte?
5. Onde encontro o detalhe?
```

Se uma tela não responder isso em 3–5 segundos, ela está mal composta.

## 22.2 Camadas de atenção

| Camada | Uso | Visual |
|---|---|---|
| Primária | ação principal, estado ativo, decisão | alto contraste controlado |
| Secundária | navegação, filtros, ações auxiliares | médio contraste |
| Terciária | metadados, apoio, timestamps | baixo contraste |
| Passiva | fundos, divisores, containers | quase invisível |
| Crítica | risco, erro, destruição | rara e explícita |

## 22.3 Regra do laranja KL

O laranja KL é assinatura, não preenchimento.

Usar laranja para:

- CTA crítico;
- active indicator;
- badge de pendência;
- estado selecionado quando semântico;
- mensagens recebidas no Chat Interno, quando definido pelo produto;
- ícone/realce de ação importante.

Evitar laranja em:

- todos os botões;
- todos os cards;
- fundos grandes;
- banners decorativos;
- estados neutros;
- ilustrações;
- elementos só para “dar marca”.

**Regra:** se tudo é laranja, nada é KL.

---

# 23. Componentes — anatomia detalhada

## 23.1 Button — matriz operacional

| Contexto | Botão recomendado | Altura | Uso |
|---|---|---:|---|
| Header de página | secondary / ghost | 32–36px | ação secundária |
| Formulário final | default ou foreground | 36px | salvar/enviar |
| Toolbar | ghost / icon | 32px | ação rápida |
| Linha de tabela | ghost / icon | 28–32px | ação contextual |
| Dialog footer | secondary + default/destructive | 36px | cancelar/confirmar |
| Ação destrutiva | destructive | 36px | excluir/remover |

### Button não pode

- ter gradiente;
- ter shadow decorativo;
- ter radius diferente do sistema;
- usar texto aspiracional;
- usar ícone sem label quando a ação não for óbvia;
- usar laranja para ações banais.

### Loading button

Anatomia:

```txt
[spinner 14px] Salvando...
```

Regras:

- manter largura para não causar layout shift;
- desabilitar clique duplo;
- texto deve dizer a ação em progresso;
- nunca usar “Loading...” genérico.

## 23.2 Input — anatomia

```txt
Label
[Input]
Helper ou erro
```

Regras:

- label sempre visível quando o campo exige precisão;
- placeholder não substitui label;
- helper text aparece antes do erro;
- erro substitui helper quando necessário;
- máscara deve preservar valor real;
- monetários em centavos.

## 23.3 Select / Combobox

Usar para listas médias e grandes.

Obrigatório:

- placeholder específico;
- busca quando houver mais de 8 opções;
- empty state útil;
- loading state quando assíncrono;
- item selecionado visível;
- keyboard navigation Radix.

Proibido:

- select fake com div;
- dropdown sem z-index correto;
- opção sem label clara;
- placeholder tipo “Selecione”. Preferir “Selecione uma obra”, “Selecione um responsável”.

## 23.4 Badge / Pill

Badge comunica estado, contagem ou categoria. Não decora.

| Tipo | Uso | Aparência |
|---|---|---|
| Status | ativo, risco, atrasado, concluído | semântico |
| Count | não lidas, pendências | compacto |
| Category | tipo de arquivo, tipo de obra | neutro |
| Role | admin, cliente, técnico | discreto |

Proibido:

- `NEW` gritante;
- badge sem função;
- badge vermelho para informação normal;
- pill grande em tudo;
- badge como decoração de card.

## 23.5 Card / Panel

Card só existe se agrupar informação com propósito.

Usar card para:

- resumo de métrica;
- bloco de formulário;
- agrupamento de tabela/filtro;
- entidade clicável;
- painel de detalhe;
- timeline item.

Não usar card para:

- preencher vazio;
- separar tudo indiscriminadamente;
- criar “dashboard de caixas”;
- dar aparência de UI pronta.

### Anatomia de panel premium

```txt
Header discreto
Conteúdo denso
Ação contextual se necessário
```

## 23.6 Tabs

Tabs são para alternar visão dentro do mesmo contexto.

Usar tabs quando:

- o objeto é o mesmo;
- a troca não muda rota mental;
- a informação é irmã.

Não usar tabs para:

- navegação global;
- esconder fluxo importante;
- compensar IA mal agrupada;
- misturar conceitos não relacionados.

## 23.7 Table

Tabela é ferramenta de decisão.

Obrigatório:

- coluna principal clara;
- status legível;
- ações no fim;
- números alinhados à direita;
- datas em padrão BR;
- hover sutil;
- empty/loading/error;
- paginação ou virtualização quando necessário.

Proibido:

- tabela crua;
- truncamento sem tooltip;
- ação destrutiva exposta demais;
- muitas cores por linha;
- coluna sem propósito.

## 23.8 Dialog / AlertDialog

Dialog é para foco. AlertDialog é para risco.

Dialog:

- criar/editar;
- detalhes rápidos;
- confirmação comum.

AlertDialog:

- excluir;
- remover acesso;
- cancelar operação crítica;
- ação irreversível.

Regra:

- ação destrutiva sempre exige confirmação proporcional;
- exclusão crítica exige digitar nome da entidade.

## 23.9 Toast

Toast informa resultado, não substitui validação.

| Tipo | Uso | Duração |
|---|---|---:|
| Success | ação concluída | 3s |
| Info | atualização neutra | 4s |
| Warning | atenção não bloqueante | 5s |
| Error | falha | persistente ou 7s |

Copy:

```txt
Projeto salvo.
Não foi possível enviar o arquivo.
Aprovação registrada.
```

Não usar:

```txt
Success!
Oops!
Something went wrong.
```

## 23.10 Empty State

Empty state deve orientar a próxima ação.

Anatomia:

```txt
Título direto
Descrição curta
CTA opcional
```

Exemplo bom:

```txt
Nenhuma tarefa vinculada
Transforme uma mensagem em tarefa para acompanhar responsável, prazo e status.
[Criar tarefa]
```

Exemplo ruim:

```txt
Nada por aqui ainda
Comece sua jornada
```

---

# 24. Padrões por área do produto

## 24.1 Sidebar interna

A sidebar interna representa operação da empresa.

Deve agrupar por intenção:

```txt
VISÃO GERAL
OPERAÇÃO
CONTROLE
GESTÃO
INTELIGÊNCIA
CONTA
```

Regra:

- active state com barra lateral laranja;
- badge discreto;
- item inativo menos contrastado;
- section label pequeno;
- nada de `NEW` chamativo.

## 24.2 Chat Interno

O Chat Interno é ferramenta de coordenação, não rede social.

Regras:

- inbox como fila de trabalho;
- mensagens com contexto de obra/projeto quando houver;
- bolhas laranjas do interlocutor podem ser mantidas se forem assinatura do produto;
- mensagens do usuário atual podem usar navy;
- pins viram decisões/referências fixadas;
- arquivos têm tipo, origem e ação;
- tarefas podem nascer de mensagem;
- painel lateral é contexto, não perfil social.

## 24.3 Painel do Cliente

O cliente acompanha, entende, decide e fala com a KL.

Regra crítica:

- cliente não acessa financeiro;
- sem custos, pagamentos, parcelas, vencimentos ou saldo;
- aprovações têm rota própria;
- mensagens e atualizações reduzem ansiedade;
- documentos só aparecem se liberados.

## 24.4 Financeiro Interno

Financeiro é interno.

Regras:

- dados monetários em BRL;
- edição com validação forte;
- ações destrutivas auditáveis;
- status derivado sempre explicado;
- tabelas densas;
- gráficos com poucos tons e legendas claras;
- nada de card decorativo.

## 24.5 Projetos / Obras

Projeto é entidade central.

Cada detalhe de projeto deve responder:

```txt
Qual é o status?
O que avançou?
O que está em risco?
Quem é responsável?
Qual é a próxima ação?
Quais documentos/importâncias estão vinculados?
```

---

# 25. Padrões de layout

## 25.1 Page shell

```txt
Page header
  título
  subtítulo/contexto
  ações principais

Content
  filtros/busca se necessário
  conteúdo primário
  suporte lateral ou cards secundários
```

## 25.2 Page header

Obrigatório:

- título direto;
- subtítulo útil quando necessário;
- ações à direita;
- sem hero visual decorativo.

## 25.3 Filtros

Filtros devem ficar perto do conteúdo que controlam.

Regras:

- busca à esquerda;
- filtros principais próximos;
- botão “limpar filtros” se houver filtros ativos;
- filtros ativos visíveis;
- não esconder filtro crítico em menu obscuro.

## 25.4 Detail page

Padrão:

```txt
Header da entidade
Status + metadados
Tabs ou seções
Conteúdo principal
Painel de contexto se necessário
```

## 25.5 Dashboard

Dashboard não é vitrine.

Cada card precisa representar:

- estado;
- risco;
- ação;
- tendência;
- exceção.

Se um card só repete número sem decisão, remover.

---

# 26. Padrões de conteúdo e microcopy

## 26.1 Tom

Direto, operacional, sem marketing.

Preferir:

```txt
Aprovar etapa
Enviar documento
Criar tarefa
Ver pendências
Solicitar chamada
```

Evitar:

```txt
Explore oportunidades
Desbloqueie insights
Comece agora
Transforme sua gestão
```

## 26.2 Erros

Erro deve dizer:

```txt
O que aconteceu.
Por que importa.
Como resolver.
```

Exemplo:

```txt
Não foi possível enviar o arquivo.
Verifique sua conexão e tente novamente.
```

## 26.3 Confirmações

Exemplo:

```txt
Documento enviado.
A equipe já pode acessar o arquivo.
```

## 26.4 Estados vazios

Não culpar usuário.

Ruim:

```txt
Você ainda não criou nada.
```

Bom:

```txt
Nenhum documento liberado ainda.
Quando a KL publicar arquivos desta obra, eles aparecerão aqui.
```

---

# 27. Acessibilidade operacional

## 27.1 Contraste funcional

Além do AA, validar:

- texto pequeno em muted;
- texto dentro de badge;
- ícone sem label;
- placeholder;
- linha selecionada;
- active item em sidebar;
- mensagem de chat;
- tabela em dark mode.

## 27.2 Keyboard

Obrigatório em:

- dialogs;
- dropdowns;
- command palette;
- table actions;
- sidebar;
- tabs;
- chat composer;
- upload menu.

## 27.3 Foco visível

Nunca remover focus ring. Ajustar, mas não apagar.

---

# 28. Regras técnicas para o Lovable

## 28.1 Preferir shadcn/ui

Usar componentes existentes antes de criar custom:

- Button;
- Input;
- Textarea;
- Dialog;
- AlertDialog;
- DropdownMenu;
- Popover;
- Select;
- Command;
- Tabs;
- Badge;
- Table;
- Tooltip;
- Toast/Sonner.

## 28.2 Proibir hardcode visual

Não usar:

```tsx
className="bg-[#ff4b2b]"
className="rounded-xl"
className="shadow-2xl"
className="text-purple-500"
```

Usar tokens:

```tsx
className="bg-primary text-primary-foreground"
className="rounded-[6px]"
className="border border-border"
```

## 28.3 Checklist de implementação

Antes de concluir, Lovable deve validar:

- sem hex novo;
- sem fonte nova;
- sem radius novo;
- sem shadow decorativa;
- sem componente duplicado;
- sem cor fora de token;
- sem copy genérica;
- sem estado ausente;
- sem z-index arbitrário;
- sem layout que pareça template.

---

# 29. Rubrica de qualidade

Pontuar cada tela de 1 a 5.

| Dimensão | 1 | 3 | 5 |
|---|---|---|---|
| Clareza | confusa | compreensível | óbvia em 3s |
| Densidade | vazia | aceitável | útil e escaneável |
| Consistência | improvisada | parcialmente alinhada | 100% DS |
| Produto | genérica | parece sistema | parece KL Control |
| Ação | sem prioridade | ação visível | ação correta é inevitável |
| Anti-IA | template | ok | produto real premium |

Mínimo aceito: **4/5 em todas**.

Se qualquer dimensão for 3 ou menos, refinar.

---

# 30. Prompt mestre para o Lovable

```md
Você é responsável por implementar/refinar uma tela do KL Control.

Siga obrigatoriamente `KL_CONTROL_DESIGN_SYSTEM_v3_ENTERPRISE.md`.

Não altere tokens, fontes, radius, shadows, cores ou escala visual.
Não crie UI fora do design system.
Não use cor hardcoded.
Não crie componente custom se já existe shadcn/ui ou componente interno equivalente.

Antes de implementar, faça um plano curto:
1. quais componentes serão usados;
2. quais tokens serão usados;
3. quais estados precisam existir;
4. quais padrões do produto se aplicam;
5. quais coisas estão proibidas nesta tela.

Depois implemente com refino editorial:
- preservar o que já funciona;
- remover ruído;
- melhorar hierarquia;
- melhorar densidade;
- melhorar consistência;
- não decorar.

Depois faça revisão adversarial:
- parece template?
- parece IA?
- criou botão fora do sistema?
- criou cor nova?
- criou shadow/radius fora do sistema?
- faltam estados?
- a ação principal está clara?
- a tela suporta uso real diário?

Se falhar, corrija antes de finalizar.
```

---

# 31. Prompt de correção quando Lovable sair do padrão

```md
Você desviou do design system.

Corrija sem redesenhar a tela.

Procure especificamente:
- cores hardcoded;
- botões fora da hierarquia;
- radius diferente de 6px;
- sombra decorativa;
- cards sem função;
- badges decorativos;
- labels genéricas;
- estados ausentes;
- componentes custom onde deveria usar shadcn/ui;
- uso excessivo de laranja;
- aparência de template/IA.

Refatore para seguir `KL_CONTROL_DESIGN_SYSTEM_v3_ENTERPRISE.md`.
Mantenha funcionalidade e estrutura.
Só ajuste UI/UX, consistência e governança visual.
```

---

# 32. Definition of Done visual

Uma tela só está pronta quando:

- [ ] usa apenas tokens do design system;
- [ ] usa Inter e escala oficial;
- [ ] respeita radius 6px;
- [ ] usa shadcn/ui quando aplicável;
- [ ] tem estados loading/empty/error/success quando necessário;
- [ ] tem foco visível;
- [ ] não tem copy genérica;
- [ ] tem ação principal clara;
- [ ] remove decoração sem função;
- [ ] passa veto anti-IA;
- [ ] parece produto real da KL;
- [ ] não inventa regra de domínio;
- [ ] não mistura portal interno e cliente;
- [ ] não mostra financeiro para cliente;
- [ ] não usa z-index arbitrário;
- [ ] não usa sombra decorativa;
- [ ] não cria variação visual sem necessidade.

---

# 33. Resumo executivo

Este design system não é apenas uma paleta.

Ele é um contrato entre:

```txt
produto
interface
engenharia
Lovable
usuário final
```

O objetivo não é deixar a UI “mais bonita”.

O objetivo é impedir improviso visual, reduzir cara de IA, aumentar consistência e fazer o KL Control parecer um produto interno premium, sério e usado de verdade.

**Regra final:** quando o Lovable tentar inventar, este arquivo deve cortar.
