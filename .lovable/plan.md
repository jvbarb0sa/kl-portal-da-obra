

## Plano: Adicionar formulário de edição de perfil

Adicionar um card "Editar Perfil" entre o card de informações e o de alterar senha, com campos editáveis e upload de foto.

### Alteração em `src/pages/internal/InternalProfile.tsx`

1. Adicionar estados para modo de edição: `isEditing`, `name`, `email`, `phone`, `avatarPreview`
2. Transformar o card Header para incluir botão "Editar" que alterna para modo de edição
3. Adicionar novo card "Editar Perfil" (visível quando `isEditing = true`) com:
   - Upload de foto: input `type="file"` com preview circular da imagem. Ao selecionar arquivo, usar `URL.createObjectURL` para preview
   - Campo "Nome" (Input text, pré-preenchido com `profileData.name`)
   - Campo "E-mail" (Input email, pré-preenchido)
   - Campo "Telefone" (Input tel, pré-preenchido)
   - Botões "Cancelar" e "Salvar"
4. Importar `Pencil`, `Camera` icons de lucide-react
5. No header card, mostrar a foto de preview (se houver) em vez das iniciais
6. Ao salvar, atualizar os dados locais e exibir toast de sucesso
7. Ao cancelar, reverter os valores e fechar o modo de edição

O avatar no header será atualizado com a imagem selecionada. Os dados são mock (sem backend).

