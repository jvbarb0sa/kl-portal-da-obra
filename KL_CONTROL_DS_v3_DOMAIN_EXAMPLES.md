# KL Control — DS v3 Enterprise · Exemplos de Uso por Domínio

**Anexo canônico de** `KL_CONTROL_DESIGN_SYSTEM_v3_ENTERPRISE.md`.
Mostra copy, estados, tokens e regras para os quatro domínios operacionais críticos:
**Projetos, Custos, Aprovações e Chat**.

> Regra de leitura: tudo aqui é **vinculante**. Se algo no produto divergir, o produto está errado — não este documento.
> Sem gradientes, sem glassmorphism, sem pills, sem hero inflado, sem CTA genérico ("Saiba mais", "Vamos lá"). Radius fixo `6px`. Cores apenas via tokens semânticos. Tipografia Inter, números com `font-mono-data`.

---

## Convenções comuns a todos os domínios

### Hierarquia de botão (canônica)

| Função | Variante | Token | Quando usar |
|---|---|---|---|
| Ação primária da tela | `default` | `bg-primary text-primary-foreground` | 1 por tela. Salvar, Aprovar, Criar projeto. |
| Ação destrutiva confirmada | `destructive` | `bg-destructive text-destructive-foreground` | Excluir, Rejeitar, Cancelar lançamento. |
| Ação secundária | `outline` | `border-input bg-background` | Editar, Duplicar, Exportar. |
| Ação terciária / contexto | `ghost` | `hover:bg-accent` | Ações em linha, dentro de tabelas. |
| Link textual | `link` | `text-primary underline-offset-4` | "Ver histórico", "Abrir no Drive". |

**Proibido:** botão pill (`rounded-full`), botão com gradiente, botão "premium", emoji em label, ALL CAPS decorativo.

### Status (linguagem humana — nunca "Ativo" genérico)

| Estado | Label PT | Token semântico | Uso |
|---|---|---|---|
| Em andamento | `Em andamento` | `--status-active` | Projeto/etapa fluindo no prazo. |
| Esfriando | `Esfriando` | `--status-cooling` | Sem update há 7-14 dias. |
| Em risco | `Em risco` | `--status-risk` | Atraso confirmado ou risk score ≥ 60. |
| Pausado | `Pausado` | `--muted-foreground` | Decisão explícita de pausa. |
| Concluído | `Concluído` | `--status-success` | Etapas 100% + marco final. |
| Atrasado | `Atrasado` | `--status-error` | Vencido sem reagendamento. |

### Empty state (padrão)

```
[ícone lucide 24px, muted-foreground]
Título curto e factual (ex.: "Nenhum custo lançado")
Descrição em 1 linha (o que aparece aqui e quando).
[Botão primário se houver ação direta]
```

Não usar: "Ops!", "Vazio por aqui...", ilustrações decorativas, emojis.

---

## 1. Projetos (`/internal/projects`)

### Card de projeto (lista)

- Título: `text-[14px] font-medium text-foreground`
- Cliente: `text-[12px] text-muted-foreground`
- Métricas (orçamento, % físico, % financeiro): `font-mono-data tabular-nums`
- Status: `StatusBadge` com token semântico
- Borda: `border border-border` · sem sombra · `rounded-[6px]`

**Copy canônica**

| Campo | Texto |
|---|---|
| Header tela | `Projetos` |
| Subtítulo | `{n} ativos · {n} em risco · {n} concluídos` |
| CTA primário | `Novo projeto` (não "Criar projeto novo") |
| Filtro vazio | `Nenhum projeto neste filtro` |
| Risco hover | `Risk score {n}/100 · {motivo principal}` |

**Estados obrigatórios**

- `loading` → skeleton com mesma altura do card real (evita CLS).
- `empty` → ilustra com ícone `FolderOpen`, copy `Nenhum projeto cadastrado`, CTA `Novo projeto`.
- `error` → banner `bg-destructive/10 text-destructive border-destructive/30`, copy `Não foi possível carregar projetos. Tentar novamente.`
- `risk` → badge `Em risco` à direita do título; tooltip explica o motivo.
- `paused` → opacidade `60`, badge `Pausado`, ações de edição mantidas.

**Regras**

- Projeto auto-completa quando todas as etapas chegam a 100% — não há botão "Concluir projeto".
- Status nunca é editável diretamente; deriva de etapas, prazo e risco.
- Ações em massa (selecionar múltiplos) usam `outline` + barra fixa no rodapé com contagem.

---

## 2. Custos (`/internal/costs` e painel financeiro)

### Lançamento de custo (Dialog, nunca Drawer)

- Input monetário: estado em **centavos** (`digits / 100`). Display formatado `R$ 12.345,67` com `font-mono-data`.
- Categoria: `Select` com tokens semânticos, sem cores arbitrárias por categoria.
- Status: derivado (`pendente`, `pago`, `cancelado`) — nunca digitado.

**Copy canônica**

| Campo | Texto |
|---|---|
| Título dialog | `Novo lançamento de custo` |
| CTA primário | `Lançar custo` |
| CTA secundário | `Cancelar` (ghost) |
| Validação valor | `Informe um valor maior que zero.` |
| Sucesso (toast) | `Custo lançado em {projeto}.` |
| Erro (toast) | `Não foi possível lançar o custo. Tentar novamente.` |

**Estados**

- `idle` → CTA primário desabilitado até valor > 0 e categoria escolhida.
- `submitting` → CTA com `Lançando…` + spinner 14px, dialog não fecha até resposta.
- `success` → toast verde, dialog fecha, lista atualiza otimisticamente (React Query).
- `conflict` → custo já existe naquele dia/categoria → banner `bg-status-cooling/15 text-foreground` com link `Ver lançamento existente`.

**Regras**

- Custos só podem ser lançados pelo **Painel Financeiro** (regra de fluxo único).
- Edição de valor exige confirmação dupla quando o custo já está liquidado.
- Exclusão exige digitar o valor exato (padrão de confirmação por digitação).
- Tabela de custos: cabeçalho `bg-secondary text-muted-foreground uppercase tracking-[0.06em] text-[11px]`, linhas `text-[13px]`, colunas numéricas `text-right tabular-nums`.

---

## 3. Aprovações (`/client/approvals` e `/internal/...`)

### Card de aprovação pendente

- Título: o que está sendo aprovado (`Etapa: Fundação` / `Documento: Memorial descritivo v3`).
- Solicitante + data: `text-[12px] text-muted-foreground`.
- Dois CTAs lado a lado: **Aprovar** (`default`) e **Rejeitar** (`destructive` outline).

**Copy canônica**

| Contexto | Texto |
|---|---|
| Header | `Aprovações pendentes` |
| Vazio | `Nada aguardando sua aprovação.` |
| CTA aprovar | `Aprovar` |
| CTA rejeitar | `Rejeitar` |
| Modal aprovar | `Confirmar aprovação` · descrição: `Esta ação fica registrada no histórico e notifica a equipe.` |
| Modal rejeitar | `Rejeitar com justificativa` · campo obrigatório: `Motivo da rejeição` (min 10 caracteres) |
| Toast aprovado | `Aprovação registrada.` |
| Toast rejeitado | `Rejeição registrada e enviada à equipe.` |

**Estados**

- `pending` → card padrão.
- `approved` → card colapsa para linha discreta com ícone `Check` e timestamp.
- `rejected` → card colapsa, exibe motivo abaixo, ícone `X` em `text-destructive`.
- `expired` → badge `Expirou em {data}`, ações desabilitadas.

**Regras**

- Toda aprovação é **auditada** (RLS + tabela de log). UI nunca permite "desfazer aprovação"; cria nova solicitação.
- Rejeição **sempre** exige justificativa — botão fica desabilitado sem ela.
- Sem ícones decorativos no card (selo, troféu, estrela). Apenas `Check` / `X` / `Clock` do `lucide-react`.

---

## 4. Chat (`/internal/chat`)

### Bolha de mensagem

- Própria: `bg-primary text-primary-foreground` · alinhada à direita · `rounded-[6px]`.
- Outros: `bg-secondary text-secondary-foreground` · alinhada à esquerda.
- Timestamp: `text-[11px] text-muted-foreground/70 tabular-nums`.
- Avatar: 28px, `rounded-[6px]` (não circular).

**Copy canônica**

| Contexto | Texto |
|---|---|
| Placeholder input | `Mensagem para {nome da conversa}` |
| Tooltip enviar | `Enviar (Enter)` |
| Tooltip nova linha | `Quebra de linha (Shift+Enter)` |
| Empty conversa | `Sem mensagens ainda. Diga oi.` |
| Empty lista | `Nenhuma conversa. Inicie pelo +.` |
| Erro envio | `Mensagem não enviada. Tocar para tentar de novo.` |
| Digitando | `{nome} está digitando…` (singular) · `{n} pessoas digitando…` (plural) |

**Estados de mensagem**

| Estado | UI |
|---|---|
| `sending` | Texto com `opacity-60`, sem timestamp ainda. |
| `sent` | Ícone `Check` 12px à direita do timestamp. |
| `delivered` | `CheckCheck` 12px `text-muted-foreground`. |
| `read` | `CheckCheck` 12px `text-primary`. |
| `failed` | Borda `border-destructive`, ícone `AlertCircle`, ação `Tentar novamente`. |

**Regras**

- Menções `@nome` sempre disparam trigger no banco (notificação). UI realça em `text-primary font-medium`.
- Anexos: card compacto com ícone do tipo (`FileText`, `Image`, `Paperclip`), nome em 1 linha (truncate), tamanho em `tabular-nums`.
- Reações: máximo 6 emojis padrão (`👍 ❤️ 😂 🎉 ✅ 👀`). Sem picker completo de emoji no MVP.
- Sem "bubble bounce", sem som tocando alto, sem confete em mensagem entregue.
- Threads abrem em painel lateral (`Sheet` lateral direita), nunca em Dialog modal nem em nova rota.

---

## Checklist de aceitação por domínio

Aplicar a cada PR que toca um destes domínios. Falha em qualquer item = PR rejeitado.

- [ ] Tokens: nenhum hex/rgb/classe Tailwind de paleta crua.
- [ ] Radius: somente `rounded-[6px]` (ou herdado).
- [ ] Tipografia: Inter; números financeiros e timestamps com `font-mono-data`.
- [ ] Status: label em PT humano, mapeado a token semântico.
- [ ] Copy: sem "Ops!", "Vamos lá", "Saiba mais", emojis decorativos.
- [ ] Estados: `loading`, `empty`, `error` cobertos com copy canônica.
- [ ] CTA primário: 1 por tela/dialog; secundários em `outline`/`ghost`.
- [ ] Confirmação destrutiva: digitação obrigatória do nome/valor exato.
- [ ] Tabelas: header `bg-secondary` `uppercase` 11px; linhas 13px; números à direita.
- [ ] Modais: `Dialog` (nunca Drawer/bottom sheet).
- [ ] Acessibilidade: foco visível com `ring-ring/50`, labels em todos os inputs.
