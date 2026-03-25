

## Abrir preview de documento em Dialog na mesma tela

### Mudança

**`src/components/DocumentList.tsx`**
- Adicionar estado `previewDoc` para controlar qual documento está sendo visualizado
- Trocar `window.open` do botão Eye por `setPreviewDoc(doc)`
- Adicionar um `Dialog` que exibe o conteúdo do documento:
  - Se imagem: renderizar `<img>` responsiva
  - Se PDF ou outro: renderizar `<iframe>` com `src={doc.url}` ocupando a área do dialog
- Dialog usa `max-w-4xl` com altura controlada para boa visualização
- Header do dialog mostra o nome do documento
- Botão de fechar padrão do Dialog

### Resultado
O botão de olho abre um modal inline com preview do arquivo, sem sair da página.

