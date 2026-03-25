

## Plano: Expandir tipos de arquivo aceitos no chat

### Problema
O input de arquivo do chat aceita apenas `.pdf,.dwg,.dxf,.xlsx,.docx,.png,.jpg,.zip`. Formatos como `.md`, `.txt`, `.csv`, `.json`, `.xml` e outros arquivos de texto/código são rejeitados.

### Alterações

**1. `src/components/chat/ChatInput.tsx`**
- Expandir a constante `ACCEPTED_DOC` para incluir formatos adicionais: `.md`, `.txt`, `.csv`, `.json`, `.xml`, `.html`, `.svg`, `.pptx`, `.xls`, `.rar`, `.7z`
- Resultado: `'.pdf,.dwg,.dxf,.xlsx,.xls,.docx,.pptx,.png,.jpg,.zip,.rar,.7z,.md,.txt,.csv,.json,.xml,.html,.svg'`

**2. `src/components/chat/MessageBubble.tsx`**
- Expandir a função `getFileIcon` para mapear cores/ícones para os novos tipos de arquivo (md, txt, csv, json, xml, html, pptx, etc.)

### Escopo
- 2 arquivos editados
- Nenhuma alteração de backend necessária

