## Refino de espaçamento — `ConversationList`

Apenas ajustes de spacing no bloco de cabeçalho (título + busca + filtros) e separação dele em relação à lista. Nada de mudança estrutural, cores ou tipografia.

### Alterações em `src/components/chat/ConversationList.tsx`

**Header container (linha 47):**
- `px-3 pt-3.5 pb-2` → `px-4 pt-5 pb-4`
- adicionar `border-b border-border/60` para separar visualmente do scroll de conversas

**Linha do título (linha 48):**
- `mb-2.5 px-1` → `mb-4 px-0.5`
- botão "nova conversa": `h-6 w-6` → `h-7 w-7` (alvo de toque mais confortável)

**Busca (linha 60):**
- wrapper `mb-2` → `mb-3`
- input `h-8` → `h-9`, padding lateral 28px → 30px
- ícone `left: 9px` → `10px`

**Filtros segmentados (linha 88):**
- altura `h-7` → `h-8`, padding `px-1.5` → `px-2`

**Lista (linha 130):**
- `pb-3 pt-1` → `pb-3 pt-3` (respiro extra entre header e primeira conversa)

### Resultado

- Header deixa de parecer espremido contra a borda superior e contra a lista.
- Borda inferior cria hierarquia clara: bloco de controles ↔ lista de conversas.
- Conversas ganham margem superior, evitando a sensação de "tudo colado".

Sem alteração em `ConversationItem`, cores, fontes ou comportamento.