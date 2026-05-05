# KL Control — DS v3 Enterprise · Checklist de Conformidade

**Anexo vinculante de** `KL_CONTROL_DESIGN_SYSTEM_v3_ENTERPRISE.md`.
Use este checklist **antes de abrir um PR** e **antes de aceitar qualquer tela ou componente gerado pela IA**.

> Regra: qualquer item marcado como **❌ Rejeição automática** invalida a entrega. Refazer, não "ajustar depois".

---

## Como usar

1. Rode o checklist tela por tela (não por funcionalidade).
2. Para cada item: ✅ ok · ⚠️ aceitável com justificativa escrita · ❌ rejeitar.
3. Antes de marcar ✅, valide visualmente E no código. Print não basta.
4. Em caso de dúvida entre dois caminhos, escolha o mais sóbrio (regra Anti-AI).

---

## Bloco 1 — Tokens (rejeição automática se falhar)

- [ ] **Sem cor crua**: nenhum `#hex`, `rgb(`, `rgba(`, `hsl(<num>` literal em JSX/TSX.
- [ ] **Sem classe Tailwind de paleta crua**: nada de `bg-blue-500`, `text-red-600`, `border-zinc-200`, `from-emerald-…`. Sempre tokens semânticos (`bg-primary`, `text-foreground`, `border-border`, `bg-secondary`, `text-muted-foreground`).
- [ ] **Radius**: somente `rounded-[6px]` (ou herdado dos componentes shadcn). ❌ `rounded-full` (exceto avatar quando explicitamente permitido), `rounded-xl`, `rounded-2xl`, `rounded-3xl`.
- [ ] **Sem variável nova inventada**: se precisou de uma cor que não existe no DS v3, **pare** — não crie `--my-color`. Reutilize o token semântico mais próximo.
- [ ] **HSL apenas**: tokens em `index.css` no formato `H S% L%` (sem `hsl()` no valor).
- [ ] **Tipografia**: Inter para tudo. Números financeiros, timestamps e métricas com `font-mono-data` + `tabular-nums`.
- [ ] **Foco visível**: todo elemento interativo tem `focus-visible:ring-[3px] ring-ring/50` (ou herdado). ❌ `outline-none` sem substituto.

### Comando de validação rápida

```bash
# Cor crua dentro de src/
rg -n "#[0-9a-fA-F]{3,8}\b|rgb\(|rgba\(" src/ --type tsx --type ts --type css

# Classes Tailwind de paleta crua
rg -n "\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:red|blue|green|yellow|orange|purple|pink|indigo|violet|teal|cyan|lime|emerald|sky|rose|fuchsia|amber|slate|gray|zinc|neutral|stone)-\d{2,3}\b" src/

# Radius proibido
rg -n "\brounded-(?:full|xl|2xl|3xl)\b" src/

# Gradiente / glassmorphism / blur decorativo
rg -n "\b(?:bg-gradient-|backdrop-blur-|glassmorphism)\b" src/
```

Esses checks rodam também via `src/test/design-system.test.ts` (Button, Input, Textarea, Table, Dialog).

---

## Bloco 2 — Layout & densidade

- [ ] **Hierarquia clara**: 1 título principal por tela (`page-title`), 1 subtítulo factual (`page-subtitle`).
- [ ] **Grid consistente**: spacing em múltiplos de 4px. Sem números aleatórios (`gap-[13px]`).
- [ ] **Densidade real**: tabelas com linhas de 12–16px de padding vertical, não "card spa relax".
- [ ] **Sem hero inflado**: nada de banner gigante com headline aspiracional. Hero = informação operacional.
- [ ] **Sem container vazio**: cada `panel` / `card` carrega informação útil. Se vazio, mostrar empty state canônico.
- [ ] **Mobile**: layout testado em ≤ 414px. ❌ scroll horizontal não-intencional.

---

## Bloco 3 — Componentes

### Botão
- [ ] 1 CTA primário por tela/dialog. Demais em `outline` ou `ghost`.
- [ ] Label verbal direto (`Lançar custo`, `Aprovar`, `Salvar alterações`). ❌ "Saiba mais", "Vamos lá", "Continuar →" decorativo.
- [ ] Sem emoji em label. Sem ícone sem motivo funcional.
- [ ] Estado `loading` com texto (`Salvando…`) + spinner 14px.
- [ ] Tamanho consistente: `default h-9` para forms, `sm h-8` para tabelas/toolbars.

### Input / Textarea / Select
- [ ] Placeholder factual e curto (`Buscar projeto`, não `Digite aqui...`).
- [ ] Label visível acima OU `aria-label`. Nunca apenas placeholder como label.
- [ ] Mensagem de erro abaixo, em `text-destructive text-[12px]`.
- [ ] Inputs monetários: estado em **centavos** (`digits / 100`), display formatado.
- [ ] Inputs numéricos: `tabular-nums` no display.

### Tabela
- [ ] Header `bg-secondary` `text-[11px]` `uppercase` `tracking-[0.06em]` `text-muted-foreground`.
- [ ] Linhas `text-[13px]`, hover `bg-accent/50`.
- [ ] Colunas numéricas `text-right tabular-nums`.
- [ ] Empty state interno; nunca tabela vazia "fantasma".
- [ ] Ordenação visível (ícone ChevronUp/Down) quando suportada.

### Dialog (nunca Drawer)
- [ ] É um `Dialog` real (Radix), com `DialogTitle` obrigatório. ❌ bottom sheet, ❌ side drawer, ❌ Sheet usado como modal central.
- [ ] CTA primário à direita, secundário à esquerda. `Cancelar` em `ghost`.
- [ ] Ação destrutiva: confirmação por **digitação exata** do nome/valor.
- [ ] Não fecha ao clicar fora se houver edição não salva (ou avisa).

### Status Badge
- [ ] Label em PT humano (`Em andamento`, `Em risco`, `Pausado`, `Concluído`, `Atrasado`). ❌ `Active`, `Pending`, `OK`.
- [ ] Cor via token semântico (`status-active`, `status-cooling`, `status-risk`, `status-error`, `status-success`).
- [ ] Sem pill arredondada full. Use `rounded-[6px]`.

### Sidebar / Nav
- [ ] Item ativo: `bg-sidebar-active` + barra lateral `inset 2px 0 0 var(--sidebar-primary)`.
- [ ] Hover sutil (`bg-sidebar-hover`), nunca scale/translate decorativo.
- [ ] Ícones `lucide-react` 16–18px. ❌ outras libs.

### Toast / Notificação
- [ ] Copy factual: o que aconteceu + onde. Ex.: `Custo lançado em {projeto}.`
- [ ] Sucesso: `bg-card border-status-success/30`. Erro: `bg-card border-destructive/30`.
- [ ] Sem som/animação chamativa. Duração 4s padrão, 6s para erro.

---

## Bloco 4 — Estados obrigatórios

Para toda lista, tabela, card, painel, dialog:

- [ ] `loading` → skeleton com **mesma altura** do conteúdo real (sem CLS).
- [ ] `empty` → ícone `lucide` 24px `muted-foreground` + título factual + descrição 1 linha + CTA quando aplicável.
- [ ] `error` → banner ou inline com `text-destructive` + ação `Tentar novamente`.
- [ ] `optimistic` → para chat e custos, refletir mudança imediatamente (React Query).
- [ ] `disabled` → `opacity-50 cursor-not-allowed`. Tooltip explicando o motivo.

---

## Bloco 5 — Copy

- [ ] Português direto, voz operacional, 1ª pessoa apenas em comunicação do sistema (`Não foi possível…`).
- [ ] Sem marketing-speak: ❌ "Incrível!", "Pronto para decolar", "Vamos lá".
- [ ] Sem placeholders cosméticos: ❌ "Lorem ipsum", "Em breve…" sem contexto.
- [ ] Datas em PT-BR: `12 nov 2026 · 14:30`. Valores em `R$ 12.345,67`.
- [ ] Status sempre humano (ver Bloco 3 / Status Badge).
- [ ] Mensagens de erro **acionáveis**: dizem o que tentar, não só o que falhou.

---

## Bloco 6 — Acessibilidade

- [ ] Todo input tem label associado (`htmlFor` ou `aria-label`).
- [ ] Contraste mínimo AA (texto principal ≥ 4.5:1; texto grande ≥ 3:1).
- [ ] Foco navegável por teclado em ordem lógica.
- [ ] Dialogs com `aria-describedby` e foco inicial correto.
- [ ] Ícones decorativos com `aria-hidden`; ícones funcionais com `aria-label`.
- [ ] Sem `div onClick`. Sempre `button` ou `a` semântico.

---

## Bloco 7 — Domínio (regras de produto)

- [ ] **Custos** lançados **só** pelo Painel Financeiro.
- [ ] **Projeto** auto-completa quando todas as etapas chegam a 100% (sem botão "Concluir").
- [ ] **Aprovações** rejeitadas exigem motivo (≥ 10 caracteres).
- [ ] **Chat**: menções `@nome` disparam trigger no banco; UI realça em `text-primary`.
- [ ] **Auth**: somente Email/Senha. ❌ Social Login.
- [ ] **Confirmação destrutiva**: digitação exata do nome/valor.
- [ ] **Realtime**: Supabase Realtime habilitado nas tabelas que a UI assume reativas.

---

## Bloco 8 — Anti-AI (veto direto)

Marcar **❌ Rejeição automática** se a tela tem qualquer um destes:

- ❌ Gradiente decorativo (header roxo→rosa, CTA arco-íris, "shimmer").
- ❌ Glassmorphism gratuito (blur+transparência sem motivo funcional).
- ❌ Blob/curva orgânica de fundo.
- ❌ Hero gigante com headline aspiracional ("Gerencie tudo em um lugar").
- ❌ Pills (`rounded-full`) como botão padrão.
- ❌ Cards "premium" com sombra dramática + borda colorida + ícone gradiente.
- ❌ Confete, animação de entrada decorativa, micro-interaction sem função.
- ❌ Emoji em label de botão, título de tela ou nome de seção.
- ❌ "Skeleton de marketing" (placeholders bonitos sem dados reais por trás).
- ❌ Layout assimétrico decorativo (cards de tamanhos aleatórios sem hierarquia).

Referência visual: **Linear, Vercel, Stripe Dashboard, Notion, Height**. Se está mais próximo de "template Dribbble", refazer.

---

## Bloco 9 — Validação técnica antes do PR

Rodar **todos**:

```bash
# 1. Lint
bun run lint

# 2. Type check (automático no build do Lovable)

# 3. Testes de design system (Button, Input, Textarea, Table, Dialog)
bunx vitest run src/test/design-system.test.ts

# 4. Testes gerais
bunx vitest run

# 5. Greps de tokens (Bloco 1)
rg -n "#[0-9a-fA-F]{3,8}\b|rgb\(|rgba\(" src/
rg -n "\brounded-(?:full|xl|2xl|3xl)\b" src/
rg -n "\b(?:bg-gradient-|backdrop-blur-)\b" src/
```

Se qualquer um falhar → **não abrir PR**.

---

## Critérios de rejeição (resumo de bolso)

Rejeite a tela imediatamente se:

1. Tem cor crua (hex/rgb/paleta Tailwind).
2. Tem radius fora de 6px em componentes-padrão.
3. Tem gradiente, glass ou blob decorativo.
4. Usa Drawer onde deveria ser Dialog.
5. Tem botão pill ou CTA genérico ("Saiba mais").
6. Tem status em inglês ou genérico ("Active").
7. Não tem `loading` / `empty` / `error` cobertos.
8. Tem hero inflado com copy aspiracional.
9. Tem sombra dramática para criar profundidade (use contraste do Black Haze).
10. Inventou variável CSS nova fora do DS v3.

---

## Rubrica final (mínimo 4/5 para aceitar — regra Lovable System Ultra)

| Eixo | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| **Tokens** | usa cor crua | mistura tokens e paleta | tokens corretos com 1-2 deslizes | 100% tokens semânticos | tokens + comentário do porquê quando ambíguo |
| **Densidade** | spa relaxado | razoável | denso | denso e ritmado | densidade Linear/Vercel |
| **Copy** | marketing-speak | genérica | factual | factual e específica | factual, específica e curta |
| **Estados** | só happy path | falta erro | falta empty | todos cobertos | todos cobertos com copy canônica |
| **Anti-AI** | tem gradiente/blob | tem 1 trope | sóbrio | sóbrio e disciplinado | indistinguível de ferramenta interna real |

Aceitação: **soma ≥ 20** *e* nenhum eixo abaixo de 4.
