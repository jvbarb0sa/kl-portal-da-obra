

## Redesign do ChatInput — Estilo da Referência

A referência mostra um layout de input em bloco (card), não em pílula. A estrutura é:

```text
┌─────────────────────────────────────────────────┐
│  Reply preview (quando ativo)              [X]  │
├─────────────────────────────────────────────────┤
│  B  I  U                    ← toolbar formatação│
│                                                 │
│  Escreva a mensagem para André Melo             │
│  (textarea multi-linha, sem borda arredondada)  │
│                                                 │
│  [📎 Anexar]  [😊]                    [🎤] [⬆] │
└─────────────────────────────────────────────────┘
```

### Mudancas no `ChatInput.tsx`

1. **Container exterior** — card com `rounded-2xl`, borda sutil, `bg-muted/30`, padding interno. Sem `borderTop` separador.

2. **Toolbar de formatação (B / I / U)** — 3 botões toggle acima do textarea. Puramente visual por enquanto (bold, italic, underline) — podem ser funcionais depois. Ficam na parte superior do card interno.

3. **Textarea** — mudar de `rounded-full` (pílula) para textarea retangular sem borda, `bg-transparent`, placeholder dinâmico "Escreva a mensagem para {nome}...". Remove o estilo de pílula. Auto-grow multi-linha.

4. **Barra inferior (dentro do card)** — layout `flex justify-between`:
   - Esquerda: botão "Anexar" (pill com ícone + texto) + botão emoji (😊) circular
   - Direita: botão mic (circular, cinza) + botão send (quadrado arredondado, azul navy, com ícone ArrowUp). Crossfade mic↔send mantido.

5. **Botão Send** — mudar de circular para `rounded-xl` (quadrado arredondado ~12px), fundo navy sólido, ícone `ArrowUp` em vez de `Send`.

6. **Botão Anexar** — pill com borda (`border rounded-full px-3 py-1.5`), ícone paperclip + texto "Anexar". Abre o mesmo dropdown.

7. **Emoji inline** — botão 😊 circular ao lado do Anexar, abre EmojiPicker que insere emoji no texto.

### Arquivo modificado

- `src/components/chat/ChatInput.tsx` — reescrita completa do layout

