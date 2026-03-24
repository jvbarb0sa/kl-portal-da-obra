

## Fix: Chat input cortado na parte inferior

### Problema
O container de mensagens (`relative flex-1` na linha 297 do ChatArea.tsx) nao tem `min-h-0`, o que em flexbox column faz o conteudo interno (ScrollArea) expandir alem do container pai, empurrando o input para fora da viewport.

### Correcao
- `ChatArea.tsx` linha 297: adicionar `min-h-0` ao div wrapper das mensagens: `className="relative flex-1 min-h-0"`

Isso e a correcao classica de flexbox: em flex-column, items com `flex-1` precisam de `min-h-0` para respeitar o overflow do conteudo filho.

### Arquivo
- `src/components/chat/ChatArea.tsx` — 1 linha alterada

