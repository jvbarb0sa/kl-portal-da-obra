

## Redesign do ChatEmptyState — Nivel Apple

O estado atual e um "splash screen de template": icone gigante com gradiente + badge laranja sobreposto, titulo "Chat KL" em bold, botao com shadow exagerado, e uma lista de features (mencionar, audio, arquivos) que ninguem pediu. Isso grita "gerado por IA".

### Referencia: Como a Apple faz
iMessage/Slack quando nenhuma conversa esta selecionada: fundo limpo, uma unica linha de texto sutil, sem branding, sem icones decorativos, sem lista de features. A confianca vem do silencio visual.

### O que muda

**`no-selection` (tela principal)**
- Remover o icone duplo (MessageCircle + Send badge) — substituir por nada, ou no maximo o logo KL em opacidade muito baixa (8-10%) como watermark sutil
- Remover titulo "Chat KL" — o usuario ja sabe onde esta
- Texto unico discreto: "Selecione uma conversa para começar" em cinza claro, font-weight normal
- Remover a lista de features (mencionar/audio/arquivos) — isso e documentacao, nao UI
- Botao "Nova mensagem" fica mas simplificado: sem gradiente, sem shadow pesado — apenas outline sutil ou texto com underline

**`no-conversations`**
- Mesmo tratamento minimalista: texto + botao limpo

**`no-messages`**
- Remover o icone de 56px com fundo decorativo
- Remover emoji 👋
- Texto simples: "Envie a primeira mensagem" em cinza discreto

**`no-results`**
- Remover icone decorativo, apenas texto

### Arquivo modificado
- `src/components/chat/ChatEmptyState.tsx`

