

## Plano: Reposicionar "Portal do Cliente"

O texto "Portal do Cliente" está embaixo do logo no topo da sidebar — visualmente fraco e mal posicionado.

### Proposta

Mover o subtítulo para uma **topbar horizontal** no conteúdo principal (área à direita da sidebar), como um header fixo discreto. A sidebar fica apenas com o logo.

**Alteração em `src/layouts/ClientLayout.tsx`:**
- Remover `<span>Portal do Cliente</span>` do bloco do logo na sidebar
- Adicionar um `<header>` horizontal no topo da área de conteúdo com o texto "Portal do Cliente" alinhado à esquerda, estilo `text-sm uppercase tracking-wider text-muted-foreground`, com borda inferior e padding consistente
- O conteúdo (`<Outlet />`) fica abaixo do header

Resultado: sidebar limpa só com logo + nav, e o identificador do portal fica no header do conteúdo.

