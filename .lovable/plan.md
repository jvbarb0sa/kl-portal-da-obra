

## Plano: Melhorar UI do bloco de usuário no sidebar

### Problema
O avatar "RA" está pequeno, com fundo `bg-primary/10` (laranja translúcido sobre navy) que fica visualmente fraco. O layout do bloco de usuário + "Sair" está apertado e sem hierarquia visual clara.

### Alterações em `src/layouts/ClientLayout.tsx`

1. **Avatar maior**: `h-8 w-8` → `h-10 w-10 rounded-lg` com fundo `bg-sidebar-accent` (navy mais escuro) para contraste sólido
2. **Texto do nome**: aumentar para `text-sm font-semibold` 
3. **Texto da empresa**: manter `text-xs` com `text-sidebar-foreground/70` para hierarquia
4. **Separação visual**: adicionar mais padding e espaçamento entre o bloco de usuário e o botão Sair
5. **Botão Sair**: estilo mais sutil com `opacity-70 hover:opacity-100` para não competir com o perfil
6. **Padding do container**: `px-3 py-3` → `px-4 py-4` para respirar mais

