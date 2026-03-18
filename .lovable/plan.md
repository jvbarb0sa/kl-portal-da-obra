

## Plano: Adicionar seção de alteração de senha na página de perfil

Adicionar um terceiro card na página de perfil com um formulário para alterar a senha.

### Alteração em `src/pages/internal/InternalProfile.tsx`

1. Adicionar imports: `useState` do React, `Button`, `Input`, `Label`, `Lock` icon, `useToast`
2. Adicionar um novo Card "Alterar Senha" abaixo do card de informações com:
   - Campo "Senha atual" (type password)
   - Campo "Nova senha" (type password)
   - Campo "Confirmar nova senha" (type password)
   - Botão "Alterar Senha"
3. Validação local: verificar se nova senha e confirmação coincidem, e se todos os campos estão preenchidos
4. Ao submeter, exibir toast de sucesso (mock, sem backend por enquanto)
5. Limpar campos após submissão

O formulário será funcional na UI mas sem integração com backend (dados são mock). Quando Supabase for conectado, bastará chamar `supabase.auth.updateUser({ password })`.

