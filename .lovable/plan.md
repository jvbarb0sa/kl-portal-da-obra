
## Plano: Remover o SidebarTrigger do header

Remover o botão de toggle do sidebar (ícone de painel) do header em `src/layouts/InternalLayout.tsx`.

### Alteração

**`src/layouts/InternalLayout.tsx`** — Simplificar o header removendo o `SidebarTrigger` e o `<div />` vazio, deixando o header limpo. Também remover o import de `SidebarTrigger`.
