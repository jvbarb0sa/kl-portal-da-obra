

## Plano: Remover avatar "KL" do header

Remover o bloco de avatar/iniciais "KL" do canto direito do header em `src/layouts/InternalLayout.tsx` (linhas 112-116). O perfil do usuário já está no sidebar, então é redundante.

### Alteração

**`src/layouts/InternalLayout.tsx`** — remover as linhas 112-116 do header, deixando apenas o `SidebarTrigger` à esquerda.

