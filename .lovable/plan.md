

## Plano: Adicionar botão "Entrar com Google" na tela de login (visual)

### O que muda

Quando a aba "Cliente" estiver selecionada, exibir um botão "Entrar com Google" abaixo do formulário de email/senha, separado por um divisor "ou". Quando "Equipe Interna" estiver ativa, o botão Google fica oculto.

### Alterações em `src/pages/Login.tsx`

1. Adicionar um ícone SVG inline do Google (sem dependência extra)
2. Após o `<Button type="submit">`, quando `role === 'client'`:
   - Divisor visual com texto "ou"
   - Botão outline "Entrar com Google" com ícone colorido do Google
   - Ao clicar, navega para `/client/projects` (mock, sem auth real)
3. Manter o layout e tokens do design system existente

Nenhum outro arquivo precisa ser alterado.

