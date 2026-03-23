

## Auditoria: Listagem de Projetos Internos (`InternalProjects.tsx`)

---

### 1. Separador decorativo (linha 132)

`<div className="border-b border-border mb-5" />` — linha horizontal entre header e busca. Não separa nada semanticamente. Ruído visual.

**Ação**: Remover.

---

### 2. Etapa atual com badge colorido genérico (linhas 226-230)

`bg-blue-50 text-blue-600` para etapa e `bg-slate-50 text-slate-400` para "Não iniciado". Badges decorativos com cores hardcoded — padrão template. A etapa é dado textual, não precisa de badge com background.

**Ação**: Trocar por texto simples `text-[13px] text-muted-foreground`. Sem fundo, sem pill. Se "Não iniciado", usar `text-muted-foreground/50` com `—` ou texto direto.

---

### 3. Barra de progresso minúscula na tabela (linhas 233-238)

Barra de 1.5px com 80px de largura fixa. Quase invisível, não comunica nada útil nesse tamanho. O número `32%` ao lado já é suficiente.

**Ação**: Remover a barra. Mostrar só o número com `font-mono-data`. Se quiser tensão visual, colorir o número: vermelho se < 30%, verde se > 70%, muted no meio.

---

### 4. "gasto: R$ X" em verde/vermelho (linha 242)

`gasto: R$ 850.000` com cor condicional. O label "gasto:" é redundante — está embaixo do orçamento, o contexto já diz. E a cor verde/vermelho em texto de 11px é difícil de ler.

**Ação**: Manter o valor gasto mas remover label "gasto:". Mostrar só o valor, e se estiver acima do orçamento, usar `text-destructive` no valor gasto. Se dentro, `text-muted-foreground`.

---

### 5. Coluna "Ações" com header "Ações" (linha 206)

Header de coluna dizendo "Ações" é genérico. O botão `⋯` já comunica que tem opções.

**Ação**: Remover o texto "Ações" do `<th>`. Deixar coluna sem header (width mínima, alinhada à direita).

---

### 6. Mobile card — ícone Calendar decorativo (linha 173)

`<Calendar className="h-3 w-3" />` antes da data. Ícone de 12px acompanhando um dado que já é claramente uma data. Não adiciona informação.

**Ação**: Remover o ícone. Texto direto.

---

### 7. Mobile card — footer com botões Editar/Excluir separado (linhas 180-187)

Footer com `border-t` e dois botões ghost. Cria uma seção separada no card que parece desconectada do conteúdo. Padrão de card template.

**Ação**: Mover ações para um dropdown `⋯` no canto superior direito do card, igual ao desktop. Elimina o footer.

---

### 8. EmptyState com ícone grande centralizado (linhas 122-129)

Mesmo padrão já identificado no dashboard. Ícone `FolderKanban` grande + texto motivacional. Genérico.

**Ação**: Simplificar. Texto à esquerda sem ícone hero. Manter o botão de ação.

---

### Resumo

| # | O que | Ação |
|---|-------|------|
| 1 | Separador decorativo | Remover |
| 2 | Badge colorido na etapa | Texto simples |
| 3 | Barra de progresso na tabela | Remover, só número |
| 4 | Label "gasto:" redundante | Remover label |
| 5 | Header "Ações" | Remover texto |
| 6 | Ícone Calendar no mobile | Remover |
| 7 | Footer mobile com botões | Dropdown no canto |
| 8 | EmptyState com ícone hero | Reduzir |

### Arquivo
- `src/pages/internal/InternalProjects.tsx`

