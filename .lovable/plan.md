

## Plano: Remover "Hub da Obra" do sidebar interno

### Alteração em `src/layouts/InternalLayout.tsx`

Linhas 27-32: Simplificar o bloco do logo para ficar igual ao do `ClientLayout` — apenas o logo centralizado à esquerda, sem o texto "Hub da Obra" e sem o `gap-1` / `items-start`.

**De:**
```tsx
<div className="flex flex-col items-start gap-1 py-5 px-6 border-b border-sidebar-border shrink-0">
  <img src={logoWhite} alt="Logo" className={collapsed ? "h-8" : "h-12"} />
  {!collapsed && (
    <span className="text-xs uppercase tracking-wider text-sidebar-foreground">Hub da Obra</span>
  )}
</div>
```

**Para:**
```tsx
<div className="flex items-center py-5 px-6 border-b border-sidebar-border shrink-0">
  <img src={logoWhite} alt="Logo" className={collapsed ? "h-8" : "h-12"} />
</div>
```

