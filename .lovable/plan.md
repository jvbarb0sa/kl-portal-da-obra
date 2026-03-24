

## Melhoria da Toolbar de Ações nas Mensagens

### Problema
A toolbar de ações (emoji, reply, pin, more) aparece com `position: absolute; top: -36px`, flutuando **acima** da mensagem. Quando há mensagens consecutivas próximas, ela sobrepõe o conteúdo acima, ficando difícil de clicar e visualmente confusa.

### Solução
Mover a toolbar para **dentro da bolha**, no canto superior direito (mensagens recebidas) ou superior esquerdo (mensagens enviadas), como uma barra inline que aparece no hover — similar ao padrão do Slack/WhatsApp Web. Isso elimina o problema de sobreposição.

### Mudanças em `MessageBubble.tsx`

1. **Remover o absolute top negativo** — a toolbar não vai mais flutuar fora do container da mensagem.

2. **Posicionar a toolbar como overlay interno** — dentro do `<div>` da bolha, com `absolute top-0 right-0` (ou `left-0` para mensagens próprias), com um leve offset negativo vertical (`-top-3`) para ficar elegantemente na borda superior da bolha sem sair do container pai.

3. **Manter o `z-10`** e o estilo visual (fundo branco, borda, sombra, rounded-full), mas agora ancorado ao container da bolha em vez do container do row inteiro.

4. **Ajustar o container pai** da bolha para ter `overflow-visible` e posição relativa, garantindo que a toolbar fique visualmente "colada" na borda da bolha.

### Arquivo modificado
- `src/components/chat/MessageBubble.tsx` — reposicionar toolbar de hover

