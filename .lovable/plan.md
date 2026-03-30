

## Corrigir posição do botão X no dialog de edição

### Problema
O botão X está com estilo "flutuante" (circular, backdrop-blur, por cima do conteúdo) — parece um overlay indesejado. O usuário quer que ele fique integrado no header, acima das informações, sem sobreposição.

### Solução
1. **Remover os estilos `[&>button]` do `DialogContent`** que forçam o botão a ficar flutuante com fundo blur e borda circular
2. **Mover o botão X para dentro do header contextual** — posicionar no canto superior direito do bloco `px-5 py-4 border-b`, alinhado com "Parcela #3"
3. Usar um botão simples com `hover:bg-muted` sem fundo circular ou backdrop — integrado visualmente no header

### Arquivo
`src/components/financial/InstallmentsTable.tsx` — linhas 488 e 504-511

### Mudança concreta
- Linha 488: remover todos os `[&>button]:...` do className do DialogContent
- Linha 504-511: adicionar um `<DialogClose>` manual dentro do header, ao lado do badge, com posição relativa (não absolute)
- O `<DialogClose>` nativo do DialogContent será escondido ou substituído pelo manual

