

## Botões de Visualizar e Baixar sempre visíveis nos documentos

### Problema
- O botão de download só aparece no hover, o usuário não sabe que pode baixar
- Não existe opção de visualizar/pré-visualizar o documento

### Mudanças

**`src/components/DocumentList.tsx`**
- Remover `opacity-0 group-hover:opacity-100` do botão de download para ficar sempre visível
- Adicionar botão "Visualizar" com ícone `Eye` ao lado do botão de download
- O botão Visualizar abre o arquivo em nova aba (`window.open(doc.url, '_blank')`)
- Ambos os botões ficam sempre visíveis, com tooltip ou texto acessível
- Layout: dois botões lado a lado no canto direito de cada linha, com ícones `Eye` e `Download`

**Resultado**: O usuário vê claramente as duas opções (Visualizar e Baixar) sem precisar passar o mouse por cima.

