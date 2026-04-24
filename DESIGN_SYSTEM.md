# KL Control — Design System v2.0

> **Clareza operacional em tempo real**
> Sistema de gestão de obras da **KL Engenharia Elétrica LTDA**.
> Centro de comando operacional, não dashboard SaaS.

---

## Mudanças desta versão

Refino voltado a **subtrair o decorativo** e endurecer a identidade operacional. Itens removidos ou restritos:

- Stagger animations em listas, tabelas e KPIs
- Hover-lift (`translate-y`) em cards e linhas
- Animated counters (`useCountUp`)
- Hero de Dashboard com saudação contextual
- `SuccessAnimation` com bounce/pulso radial
- Skeleton shimmer (substituído por opacity-pulse)
- `glass`/`glass-strong` no catálogo público de surfaces
- Pulse decorativo em badges (limitado a 3 casos auditados)
- Onboarding cerimonioso na primeira entrada

A identidade visual base — Black Haze, Navy, Coral, `font-mono-data`, radius 6px, dialogs centralizados — é preservada integralmente.

---

## 1. Identidade do Produto

O **KL Control System** é uma ferramenta interna de gestão operacional, financeira, documental e relacional de obras elétricas.

A interface deve transmitir:

- **Precisão operacional**
- **Confiança técnica**
- **Densidade controlada**
- **Agilidade de decisão**
- **Clareza para equipe interna e clientes**

O sistema **não** deve parecer landing page, SaaS genérico, app de produtividade pessoal ou ferramenta pública. Deve parecer um **painel de comando de engenharia**.

---

## 2. Princípios de Design

### 2.1 Subtrair antes de somar

Antes de adicionar um elemento, perguntar: existe algo que pode ser removido para alcançar o mesmo objetivo? Decoração sem função é defeito.

### 2.2 Densidade controlada

O produto lida com muitos dados: obras, etapas, custos, documentos, aprovações, clientes, equipe, agenda, notificações. A interface deve permitir leitura rápida sem parecer poluída e sem encher de espaço vazio "respirando".

### 2.3 Consistência obsessiva

Os mesmos padrões de cor, espaçamento, tipografia, borda, ícone e componente devem se repetir em todo o sistema. Variações precisam ser justificadas funcionalmente.

### 2.4 Operacional, não promocional

Foco em execução. Evitar textos de marketing, blocos hero, ilustrações genéricas, gradientes decorativos, vazio visual cerimonioso.

### 2.5 Animação serve à compreensão, não à apresentação

Animação só existe para sinalizar mudança de estado, transição entre contextos, ou feedback de ação. Animação como "experiência" é ruído.

### 2.6 Dark mode first-class

Todos os tokens devem funcionar corretamente em light e dark mode.

---

## 3. Base Técnica

- **Framework:** React 18 + Vite + TypeScript
- **Estilo:** Tailwind CSS v3
- **Tokens:** CSS variables em HSL no `src/index.css`
- **Componentes:** shadcn/ui customizado
- **Ícones:** exclusivamente `lucide-react`
- **Animações:** Framer Motion (uso restrito — ver seção 15) + keyframes utilitários
- **Backend:** Lovable Cloud
- **Autenticação:** e-mail/senha, sem OAuth/social login

---

## 4. Tokens de Cor

Todas as cores devem usar tokens semânticos. Cores hardcoded em componentes são proibidas exceto em casos justificados (ex: charts, brand assets).

### 4.1 Tokens principais

| Token | Light | Dark | Uso |
|---|---:|---:|---|
| `--background` | `224 14% 94%` | `228 16% 6%` | Fundo principal da aplicação |
| `--foreground` | `222 14% 16%` | `210 20% 93%` | Texto principal |
| `--card` | `0 0% 100%` | `226 14% 12%` | Cards e painéis |
| `--card-foreground` | `222 14% 16%` | `210 20% 93%` | Texto sobre cards |
| `--popover` | `0 0% 100%` | `226 14% 15%` | Menus, popovers e overlays |
| `--primary` | `8 81% 53%` | `8 81% 58%` | CTAs, foco, ação principal |
| `--primary-foreground` | `0 0% 100%` | `0 0% 100%` | Texto sobre primary |
| `--secondary` | `220 14% 97%` | `226 14% 16%` | Fundos secundários, header de tabela |
| `--muted` | `218 16% 86%` | `226 12% 18%` | Elementos discretos |
| `--muted-foreground` | `215 18% 48%` | `215 14% 55%` | Texto secundário |
| `--border` | `218 16% 86%` | `226 12% 20%` | Bordas e divisores |
| `--input` | `218 16% 86%` | `226 12% 18%` | Inputs |
| `--ring` | `8 81% 53%` | `8 81% 58%` | Focus ring |
| `--destructive` | `0 72% 51%` | `0 62% 52%` | Ações destrutivas e erros |

---

## 5. Paleta Black Haze

Escala neutra proprietária do sistema. (Inalterada na v2.)

| Token | Valor HSL | Uso sugerido |
|---|---:|---|
| `--black-haze-50` | `220 14% 97%` | Superfícies muito claras |
| `--black-haze-100` | `224 14% 94%` | Background light |
| `--black-haze-200` | `218 16% 86%` | Borders, muted, progress tracks |
| `--black-haze-300` | `216 17% 74%` | Divisores suaves |
| `--black-haze-400` | `214 16% 60%` | Texto terciário |
| `--black-haze-500` | `215 18% 48%` | Texto secundário |
| `--black-haze-600` | `216 20% 39%` | Texto auxiliar escuro |
| `--black-haze-700` | `218 20% 32%` | Superfícies dark elevadas |
| `--black-haze-800` | `218 18% 27%` | Cards auxiliares dark |
| `--black-haze-900` | `218 16% 24%` | Background dark alternativo |
| `--black-haze-950` | `222 14% 16%` | Texto principal light |

---

## 6. Navy Sidebar

Inalterada. Navegação lateral em paleta navy para estabilidade e comando.

| Token | Valor HSL | Uso |
|---|---:|---|
| `--navy` | `220 45% 15%` | Fundo da sidebar |
| `--navy-hover` | `220 40% 20%` | Hover de item |
| `--navy-active` | `220 38% 24%` | Item ativo |
| `--navy-light` | `220 36% 28%` | Apoios visuais (separadores, labels) |

---

## 7. Status Semânticos

### 7.1 Status funcionais

| Token | Valor | Uso |
|---|---:|---|
| `--status-success` | `142 71% 45%` | Aprovado, pago, concluído, ativo |
| `--status-warning` | `38 92% 50%` | Pendente, atenção, cooling |
| `--status-error` | `0 84% 60%` | Risco, bloqueado, perdido, vencido |
| `--status-info` | `217 91% 60%` | Agendado, andamento, informativo |

### 7.2 Status de projeto

| Status | Label | Token |
|---|---|---|
| `active` | Ativo | success |
| `cooling` | Esfriando | warning |
| `risk` | Em risco | error |
| `lost` | Perdido | error (muted) |
| `completed` | Concluído | success/primary |
| `paused` | Pausado | muted |

Regra: linguagem humana e operacional. Evitar labels genéricos ou jargão técnico.

---

## 8. Charts

| Token | Valor HSL |
|---|---:|
| `--chart-1` | `8 81% 53%` |
| `--chart-2` | `160 60% 45%` |
| `--chart-3` | `220 45% 15%` |
| `--chart-4` | `217 72% 56%` |
| `--chart-5` | `38 92% 50%` |
| `--chart-axis` | `220 10% 32%` |
| `--chart-grid` | `220 12% 86%` |

Gráficos com alta legibilidade, pouco ruído, números em `font-mono-data`. Sem decorações de eixo (gradient fills, glow), sem animações de entrada.

---

## 9. Tipografia

### 9.1 Família

- Display/body: `Inter`, via `--font-display`
- Dados tabulares: `font-mono-data` (ativa `tabular-nums` + `font-feature-settings: "tnum"`)
- Base HTML: `14px`

### 9.2 Escala de texto

| Classe / tamanho | Uso |
|---|---|
| `text-[22px]` | Títulos de página |
| `text-lg` | Títulos de dialogs/modais |
| `text-[14px]` | Títulos de seções |
| `text-[13px]` | Tabelas, nomes e corpo compacto |
| `text-[12.5px]` | Listagens compactas |
| `text-[12px]` | Dados e valores |
| `text-[11px]` | Labels de seção, cabeçalhos de tabela |
| `text-[10px]` | Badges, micro-labels, contadores |

### 9.3 Regras tipográficas

- Valores numéricos e monetários: sempre `font-mono-data`
- Labels de seção: `text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground/55`
- Títulos de página: `text-[22px] font-semibold tracking-[-0.4px] leading-[1.2]`
- **Não usar** counters animados (`useCountUp`, etc). Número aparece estático
- **Não escalar** tipografia com viewport width
- Evitar títulos display oversized

---

## 10. Espaçamento

### 10.1 Página

- Padding padrão: `p-5 md:p-7`
- Espaçamento entre seções: `space-y-6`

### 10.2 Cards e painéis

- Header de painel: `px-5 py-3.5`
- Body compacto: `px-4 py-3`
- Gap tight: `gap-2.5`
- Gap normal: `gap-3`
- Gap relaxed: `gap-4`

### 10.3 Grids

| Padrão | Classe |
|---|---|
| Summary strip | `grid grid-cols-2 md:grid-cols-4 gap-3` |
| KPI row | `grid grid-cols-3 gap-3` |
| Filtros | `flex flex-col md:flex-row gap-3` |
| Cards mobile | `space-y-3` |

---

## 11. Bordas e Radius

- Radius global: `--radius: 6px`
- Cards, dialogs, inputs, buttons: `rounded-[6px]`
- `rounded-full` apenas em:
  - Avatares circulares quando necessário
  - Progress bars
  - Status dots (≤ 8px de diâmetro)

---

## 12. Sistema de Superfícies *(reescrito)*

Apenas 4 superfícies no catálogo público. Cada uma tem propósito hierárquico claro.

| Classe | Propósito | Border | Background |
|---|---|---|---|
| `.panel` | Card padrão (default em qualquer agrupamento) | `border-border` | `bg-card` |
| `.surface-primary` | Conteúdo dominante da página (tabela principal, área de trabalho) | `border-border/70` | `bg-card` |
| `.surface-support` | Conteúdo secundário (sidebars internos, caixas de apoio) | `border-border/50` | `bg-card/95` |
| `.surface-stream` | Timelines e listas verticais sem container individual por item | `border-border/40` | `bg-transparent` |

### Removidos do catálogo público

- `.surface-hero` — não existe mais. Páginas começam direto no conteúdo (ver seção 13.1).
- `.glass` e `.glass-strong` — uso restrito a Dialog backdrop (`DialogOverlay`), não disponíveis como linguagem geral.

### Profundidade

Profundidade é construída com **contraste de borda e background**, não com sombras. Sombras permitidas:

- `shadow-sm` em popovers e dropdowns abertos
- `shadow-md` em dialogs (sutil, padrão shadcn)

Proibido: `shadow-lg`, `shadow-xl`, sombras coloridas, glow, sombras decorativas em cards estáticos.

---

## 13. Componentes Padrão

### 13.1 PageHeader *(antes PageHero — renomeado e simplificado)*

Faixa única no topo da página. Substitui o antigo PageHero/Hero.

Estrutura:

```
[Breadcrumb contextual]                                [Ações principais]
[Título da página]
```

Regras:

- **Sem saudação contextual** (manhã/tarde/noite)
- **Sem subtítulo descritivo** explicando o que a página faz
- **Sem ilustração ou ícone oversized** ao lado do título
- **Sem animação de entrada própria** (entra com a transição de página, ver 15.1)
- Altura compacta: `pb-4 border-b border-border/40`

```tsx
<header className="pb-4 border-b border-border/40 flex items-end justify-between gap-4">
  <div>
    <nav className="text-[11px] text-muted-foreground/70 mb-1.5">
      Painel <span className="px-1.5">›</span> Centro de comando
    </nav>
    <h1 className="text-[22px] font-semibold tracking-[-0.4px] leading-[1.1]">
      Painel
    </h1>
  </div>
  <div className="flex items-center gap-2">
    {/* Ações */}
  </div>
</header>
```

### 13.2 Summary Strip

Faixa de KPIs abaixo do header.

Padrão:

- `grid grid-cols-2 md:grid-cols-4 gap-3`
- Card `.panel px-4 py-3`
- Ícone `w-7 h-7 rounded-md bg-secondary` (reduzido de 8 → 7)
- **Valor estático** `text-[22px] font-semibold font-mono-data tracking-[-0.3px]`
- Label `text-[10px] text-muted-foreground uppercase tracking-[0.08em]`
- **Sem animação de entrada por item** (sem stagger)
- **Sem hover-lift**, hover sutil em borda quando o card é clicável

### 13.3 StatusBadge

Padrão:

- `Badge variant="outline"`
- `text-[10px] font-semibold px-2 py-0.5`
- Cor semântica por status (background `~/12`, foreground tom forte)
- Sem pulse decorativo (ver 15.4 para os 3 casos auditados de pulse)

### 13.4 Tabelas

Padrão:

- Header: `bg-secondary border-b border-border/60`
- Cabeçalhos: `text-[11px] uppercase tracking-[0.08em] text-muted-foreground font-semibold`
- Corpo: `text-[13px]`
- Row hover: `hover:bg-muted/40` (sem `translate-y`)
- Sorting com `ArrowUpDown`, `ArrowUp`, `ArrowDown`
- Dados numéricos: `font-mono-data`
- Linhas com altura mínima `h-11` para densidade controlada
- **Sem animação de entrada por linha**

### 13.5 Cards mobile

Tabelas devem virar cards verticais no mobile.

Padrão:

- Container: `.panel p-4`
- Topo: avatar + título + status
- Metadados: `space-y-1.5 text-xs text-muted-foreground`
- Ações: menu `MoreHorizontal`
- **Sem animação escalonada de entrada**

### 13.6 Avatares

#### Empresas — `ClientAvatar`

- Quadrado com radius 6px
- Fundo colorido via hash do nome
- Iniciais em branco
- Suporte a `logoUrl`
- Fallback para iniciais

| Classe | Uso |
|---|---|
| `h-7 w-7` | Inline |
| `h-8 w-8` | Tabela |
| `h-10 w-10` | Cards |
| `h-14 w-14` | Spotlight/detail |

#### Usuários — `UserAvatar`

- Imagem ou iniciais
- Radius consistente
- Fallback `bg-primary/10`

### 13.7 Dialogs

Regra absoluta:

- Usar **Dialog centralizado**
- Nunca usar Drawer/bottom sheet, mesmo em mobile

Padrão:

- `sm:max-w-lg`
- `max-h-[85vh] overflow-y-auto`
- Confirmação destrutiva exige digitação exata do nome do item

### 13.8 Empty States

Padrão funcional, sem ilustração:

- Ícone `lucide` `h-8 w-8 text-muted-foreground/50` (não maior)
- Título `text-sm font-semibold`
- Descrição `text-[12.5px] text-muted-foreground` em uma linha
- CTA primário se aplicável

```tsx
<div className="panel p-8 flex flex-col items-center text-center gap-3">
  <Inbox className="h-8 w-8 text-muted-foreground/50" />
  <div className="space-y-1">
    <p className="text-sm font-semibold">Sem aprovações pendentes</p>
    <p className="text-[12.5px] text-muted-foreground">
      Solicitações novas aparecem aqui.
    </p>
  </div>
</div>
```

Proibido em empty states: ilustrações vetoriais decorativas, blobs coloridos, gradientes, frases motivacionais.

---

## 14. Ícones

Biblioteca única: **lucide-react**.

| Contexto | Tamanho |
|---|---|
| Inline/action | `h-4 w-4` |
| Section header | `h-3 w-3` ou `h-3.5 w-3.5` |
| KPI card | `h-4 w-4` dentro de `w-7 h-7` |
| Botão icon-only | `h-4 w-4` |
| Empty state | `h-8 w-8` (máximo) |

Regras:

- Sempre `shrink-0` quando ícone estiver ao lado de texto truncável
- Não misturar bibliotecas
- **Proibido**: ícones decorativos oversized em hero blocks (`h-12+`)
- **Proibido**: ícones flutuando atrás de texto como elemento decorativo

---

## 15. Animações *(reescrito)*

Princípio: animação serve à compreensão de mudança de estado. Animação como apresentação é proibida.

### 15.1 Transição de página

Uma única transição quando a rota muda. Os filhos da página entram juntos.

```tsx
<motion.main
  initial={{ opacity: 0, y: 4 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.12, ease: "easeOut" }}
>
  {children}
</motion.main>
```

**Proibido** dentro dessa transição:

- Stagger nos filhos (`delay: i * 0.04` etc)
- Animação individual em cards, KPIs, rows ou items de lista
- Spring, bounce ou easing dramático

### 15.2 Transitions CSS

Usar para feedback de hover, focus e mudança de estado:

| Propriedade | Duração | Easing |
|---|---|---|
| `background-color`, `color` | `120ms` | `ease-out` |
| `border-color` | `120ms` | `ease-out` |
| `opacity` | `120ms` | `ease-out` |
| `transform` (apenas em interação direta — botão pressionado) | `100ms` | `ease-out` |
| Progress bars | `400ms` | `ease-out` |

**Proibido**: transitions de `transform: translateY` em hover de cards, linhas, ou containers (hover-lift).

### 15.3 Skeleton

Substitui o `shimmer` antigo.

```css
@keyframes skeleton-pulse {
  0%, 100% { opacity: 0.55; }
  50%      { opacity: 0.85; }
}
.skeleton {
  background: hsl(var(--muted));
  border-radius: 6px;
  animation: skeleton-pulse 1.4s ease-in-out infinite;
}
```

Proibido: gradient shimmer, sweep animations, skeletons coloridos.

### 15.4 Pulse — uso restrito

Apenas três casos auditados podem usar pulse:

1. **Parcela vencida hoje** — dot vermelho `h-1.5 w-1.5` ao lado do valor
2. **Aprovação travando entrega** (etapa bloqueada por aprovação) — dot vermelho ao lado da etapa
3. **Mensagem nova em conversa ativa** — dot coral no item da lateral do chat

Em qualquer outro contexto: badge estática, sem animação.

### 15.5 Sucesso

Sem `SuccessAnimation` com bounce/pulso radial.

Padrão para confirmação de ação:

- Toast discreto no canto inferior direito (shadcn `useToast`)
- Atualização imediata do estado na UI
- Botão volta ao estado normal sem celebração

### 15.6 Keyframes disponíveis no DS

- `fade-in` (120ms, transição de página)
- `skeleton-pulse` (loading)
- `accordion-down` / `accordion-up` (collapsibles, padrão shadcn)

**Removidos**: `shimmer`, `fade-out-down`, `shake`, `collapsible-open`, `collapsible-close`.

---

## 16. Responsividade

### 16.1 Breakpoints

- Mobile: `< 768px`
- Desktop: `≥ 768px`
- Detecção utilitária: `useIsMobile`

### 16.2 Regras mobile

- Tabelas viram cards verticais (mantido)
- Gantt vira feed/timeline vertical (mantido)
- Dialog continua sendo Dialog, nunca Drawer (mantido)
- Sidebar colapsa para bottom nav
- Cards priorizam ação imediata e status

---

## 17. Formulários

### 17.1 Padrão

- shadcn/ui `Form`, `react-hook-form`, `zod`
- Labels com `<Label>`
- Inputs full-width
- Inputs com ícone: `pl-9`
- Erros inline

### 17.2 Wizards

- Steps horizontais com ícones e labels
- Navegação: Voltar / Próximo / Enviar
- Step ativo: `bg-primary/10 text-primary`
- Step completo: `text-primary cursor-pointer`
- **Sem animação de entrada nos campos** ao trocar de step (usar fade simples 120ms na área inteira)

### 17.3 Inputs monetários

Regra absoluta:

- Estado armazenado em **centavos** (integer)
- UI formata `digits / 100`
- Evitar loops de formatação

---

## 18. Padrões por Módulo

### 18.1 Painel Interno (Dashboard)

Estrutura padrão:

1. `PageHeader` — breadcrumb + título "Painel". Sem saudação.
2. `Summary Strip` — 4 KPIs estáticos
3. Grid principal com Decisões Pendentes + Alertas do Sistema (2 colunas md+)
4. Tabela de Obras Ativas (largura completa)
5. Feed de Atividades + S-Curve (2 colunas md+, opcional)

**Removido**: Hero com saudação, "Insight Operacional" decorativo, "Next Action Block" como card grande, animated counters.

### 18.2 Portal do Cliente

Visual mais limpo, ainda operacional. Mesmo padrão de PageHeader (sem saudação). Priorizar:

- Progresso da obra
- Aprovações pendentes
- Documentos relevantes
- Chamadas/reuniões
- Timeline compreensível

### 18.3 Financeiro

Priorizar:

- Valores em `font-mono-data`
- Cores semânticas: recebido (success), pendente (muted-foreground), vencido (error)
- Progress bars discretas (`h-1.5`)
- Risco financeiro com label + dot, sem badge animado
- Exportações com botões objetivos (`Download` icon)

### 18.4 Empresas

Painel destaca:

- Health Score como número + dot semântico, sem badge animado
- Receita & LTV em `font-mono-data`
- Relationship Pulse: lista de eventos, sem decoração
- Timeline Unificada
- Ações rápidas contextuais (botões secundários, não cards CTA)
- Projetos vinculados

### 18.5 Obras

Painel destaca:

- Status, etapas, checklist
- Progresso (progress bar discreta)
- Financeiro, aprovações, documentos, fotos, timeline

---

## 19. Linguagem e Nomenclatura

(Inalterada na v2.)

| Termo técnico | Termo no sistema |
|---|---|
| Clients | Empresas |
| Projects | Obras / Projetos |
| Stages | Etapas |
| Budget | Orçamento |
| Spent | Realizado |
| Team | Equipe |
| Dashboard | Painel / Centro de Comando |
| Timeline | Linha do Tempo |
| Approvals | Aprovações |
| Documents | Documentos |
| Costs | Custos |
| Installments | Parcelas |
| Payments | Pagamentos |
| Calls | Chamadas |

---

## 20. Regras Absolutas

1. Nunca usar cores hardcoded quando houver token semântico.
2. Cores em HSL, sempre.
3. Nunca usar Drawer/bottom sheet; usar Dialog.
4. `lucide-react` exclusivo para ícones.
5. `border-radius: 6px` em cards, botões, inputs e containers.
6. `font-mono-data` para números, dinheiro, percentuais e dados tabulares.
7. Empty states funcionais (ícone discreto + texto + CTA).
8. Tabelas devem ter alternativa mobile em cards.
9. Roles de usuário em tabela separada (`user_roles`), nunca em `profiles`.
10. Sem OAuth/social login.
11. Sem cadastro público.
12. Sem landing page para ferramenta operacional.
13. Sem badges genéricos para status.
14. Sem textos longos explicando funcionalidade dentro da UI.
15. Sem sombras como recurso principal de profundidade.
16. **Sem stagger animations em listas, tabelas, KPIs ou cards.** *(novo)*
17. **Sem hover-lift (`translate-y`) em containers.** *(novo)*
18. **Sem counters animados.** *(novo)*
19. **Sem hero com saudação contextual em Dashboards.** *(novo)*
20. **Sem `glass`/`glass-strong` fora de Dialog backdrop.** *(novo)*
21. **Sem skeleton com shimmer gradient.** *(novo)*
22. **Pulse limitado aos 3 casos auditados em 15.4.** *(novo)*
23. **Sem celebração visual de ação rotineira (`SuccessAnimation` com bounce, pulso radial).** *(novo)*

---

## 21. Checklist de Implementação UI

Antes de finalizar uma nova tela ou componente:

- [ ] Usa tokens semânticos?
- [ ] Funciona em dark e light mode?
- [ ] Mantém radius de 6px?
- [ ] Usa apenas lucide-react?
- [ ] Tem estado vazio funcional?
- [ ] Tem estado loading com skeleton-pulse (sem shimmer)?
- [ ] Tem estado de erro?
- [ ] É responsivo?
- [ ] Tabela vira card no mobile?
- [ ] Números usam `font-mono-data`?
- [ ] Ações destrutivas têm confirmação por digitação?
- [ ] Não usa Drawer?
- [ ] Não usa cores diretas sem necessidade?
- [ ] Não tem stagger animation? *(novo)*
- [ ] Não tem hover-lift em containers? *(novo)*
- [ ] Não tem counters animados? *(novo)*
- [ ] Não tem hero com saudação? *(novo)*
- [ ] Pulse usado apenas nos 3 casos auditados? *(novo)*

---

## 22. Classes Utilitárias

```css
.panel
.surface-primary
.surface-support
.surface-stream
.section-label
.page-title
.skeleton           /* novo — substitui shimmer */
.font-mono-data
.safe-area-bottom
```

**Removidas**: `.surface-hero`, `.glass`, `.glass-strong` (não disponíveis em uso público).

---

## 23. Anti-padrões de UI Gerada *(seção nova)*

Padrões reconhecidos como "cara de IA" / template SaaS, proibidos no KL Control:

| Padrão | Por que evitar | Substituir por |
|---|---|---|
| Stagger entrance em listas/cards/KPIs | Performativo, prejudica densidade | Transição única de página (15.1) |
| Hover-lift em cards (`translate-y`) | Template Vercel/Linear genérico | `border-color` shift + `bg-muted/40` |
| Counters animados (`useCountUp`) | Distrai do dado | Número estático |
| Hero com saudação manhã/tarde/noite | Tom de produtividade pessoal | `PageHeader` direto (13.1) |
| `Insight Operacional` decorativo | Texto genérico de IA | Cortar |
| Gradient shimmer em skeleton | Atrai atenção pro vazio | `skeleton-pulse` (15.3) |
| Pulse em badge "porque é importante" | Poluição visual | Pulse só nos 3 casos auditados (15.4) |
| `SuccessAnimation` bounce/radial | Infantiliza ação rotineira | Toast discreto + estado atualizado |
| Glassmorphism em painéis | Decorativo sem função | Surface sólida |
| Ilustrações em empty states | Cara de Figma template | Ícone discreto + texto + CTA |
| CTAs com gradient + glow | Landing page genérica | Botão sólido `bg-primary` |
| Onboarding cerimonioso | Fragiliza ferramenta interna | Login → conteúdo direto |
| Ícones decorativos oversized (`h-12+`) | Hero block clichê | Sem ícone, ou ícone funcional `h-4` |

---

## 24. Direção Visual Final

O KL Control deve parecer:

- Técnico sem ser frio
- Denso sem ser confuso
- Premium sem ser decorativo
- Operacional sem parecer legado
- Confiável para equipe e cliente

Uma tela bem feita do KL Control tem:

- Densidade de informação real (não respira por respirar)
- Cor semântica que comunica estado, não decoração
- Tipografia hierárquica clara, com mono em números
- Feedback de interação imediato e curto (~120ms)
- Empty states funcionais
- Zero coreografia de entrada

A experiência ideal é a de um **painel de comando de engenharia**: cada clique aproxima a equipe da próxima decisão correta.
