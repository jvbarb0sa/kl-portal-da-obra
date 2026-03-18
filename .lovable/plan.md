

## Plano: Melhorar contraste do sidebar e elementos sobre fundo navy

### Problemas identificados

1. **Active nav items** usam `text-foreground` (preto #1E1E1E) sobre fundo navy escuro — ilegível
2. **User name** ("Ricardo Almeida") usa `text-foreground` (preto) sobre navy — ilegível
3. **"Hub da Obra"** e **"Sair"** usam `text-muted-foreground` (cinza escuro) sobre navy — baixo contraste
4. **"Almeida Inc."** usa `text-muted-foreground` — baixo contraste

### Alterações

**`src/layouts/ClientLayout.tsx`**:
- Active nav: `text-foreground` → `text-sidebar-accent-foreground` (branco 95%)
- User name: `text-foreground` → `text-sidebar-accent-foreground`
- Subtitle "Almeida Inc.": `text-muted-foreground` → `text-sidebar-foreground`
- "Sair": `text-muted-foreground` → `text-sidebar-foreground`

**`src/layouts/InternalLayout.tsx`**:
- Active nav: `text-foreground` → `text-sidebar-accent-foreground`
- "Hub da Obra": `text-muted-foreground` → `text-sidebar-foreground`
- "Sair": `text-muted-foreground` → `text-sidebar-foreground`
- Settings active: `text-foreground` → `text-sidebar-accent-foreground`

Todas as mudanças usam as variáveis já definidas no CSS (`--sidebar-foreground: 0 0% 85%` e `--sidebar-accent-foreground: 0 0% 95%`), garantindo legibilidade sobre o fundo navy.

