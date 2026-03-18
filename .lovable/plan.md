

## Plano: Adicionar busca por nome/email na tabela de usuários

Adicionar um campo de busca (`Input` com ícone `Search`) entre os tabs de status e a tabela em `src/pages/internal/InternalUsers.tsx`.

### Mudanças em `src/pages/internal/InternalUsers.tsx`

- Novo state `search` (string)
- Input com ícone `Search` (lucide) posicionado entre as Tabs e a tabela
- Filtrar `filtered` também por `search`: match case-insensitive em `name` ou `email`
- Importar `Search` de lucide-react

Nenhum outro arquivo precisa ser alterado.

