

## Chat Nivel Apple — Refinamentos de Experiencia

Analisei todos os 10 componentes do chat em detalhe. O chat ja tem uma base solida, mas varios detalhes quebram a ilusao de produto premium. Aqui estao os refinamentos cirurgicos:

---

### Problemas Identificados

1. **Bug `Infinity:NaN`** no timer do AudioPlayer — quando o audio nao carrega, `formatDur` recebe `Infinity`
2. **Toolbar B/I/U falsa** no ChatInput — botoes que nao fazem nada sao pior que nao ter botoes
3. **Sem indicador de "scroll to bottom"** — quando o usuario sobe no historico, nao tem como voltar rapido
4. **Hover toolbar aparece sem transicao** — pop abrupto quebra a fluidez
5. **ChatEmptyState tem `hover:translate-y-[-1px]`** — viola a disciplina anti-AI
6. **Sem status online** nos avatares de conversas diretas
7. **Sem typing indicator** — nao da feedback quando alguem esta digitando

---

### Correcoes

#### 1. `MessageBubble.tsx` — Fix AudioPlayer timer bug
- `formatDur`: tratar `Infinity` e `NaN` retornando `'0:00'`
- Ja existe check parcial mas `!s` nao pega `Infinity`

#### 2. `ChatInput.tsx` — Remover toolbar B/I/U falsa
- Deletar a div com os 3 botoes Bold/Italic/Underline que nao tem funcionalidade
- O input fica mais limpo e honesto

#### 3. `ChatArea.tsx` — Botao "scroll to bottom"
- Detectar quando o usuario nao esta no fundo da scroll area
- Mostrar um FAB circular discreto com seta para baixo + badge de novas mensagens
- Click faz smooth scroll ate o fim

#### 4. `MessageBubble.tsx` — Hover toolbar com transicao suave
- Trocar renderizacao condicional (`{hovered && ...}`) por `opacity` + `pointer-events` + `transition`
- A toolbar sempre existe no DOM mas so aparece com fade de 150ms

#### 5. `ChatEmptyState.tsx` — Remover hover-lift
- Remover `hover:translate-y-[-1px]` do botao "Nova mensagem"

#### 6. `ConversationItem.tsx` — Status online nos avatares diretos
- Adicionar dot verde (online) no avatar de conversas diretas, usando o campo `lastSeen` ou `isOnline` do membro

#### 7. `ChatArea.tsx` — Typing indicator
- Subscribir ao canal realtime `typing-{conversationId}`
- Mostrar "Fulano esta digitando..." acima do input com animacao de 3 dots pulsantes
- `ChatInput.tsx` emite evento de typing via broadcast ao digitar (debounced 2s)

---

### Arquivos modificados
- `src/components/chat/MessageBubble.tsx` — fix timer + hover toolbar suave
- `src/components/chat/ChatInput.tsx` — remover B/I/U + emitir typing broadcast
- `src/components/chat/ChatArea.tsx` — scroll-to-bottom FAB + typing indicator
- `src/components/chat/ChatEmptyState.tsx` — remover hover-lift
- `src/components/chat/ConversationItem.tsx` — online status dot

