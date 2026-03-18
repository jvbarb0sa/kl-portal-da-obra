

## Plano: Mover perfil acima da linha e espaçar ações

### Alteração em `src/layouts/InternalLayout.tsx` (linhas 55-96)

Reorganizar o footer do sidebar:

1. **Perfil do usuário ACIMA do `border-t`** — mover o bloco de avatar/nome para antes da linha divisória
2. **Linha divisória** — `border-t` fica entre o perfil e as ações
3. **Mais espaço entre Configurações e Sair** — trocar `space-y-0.5` por `space-y-2`
4. **Padding mais generoso** nas ações (`pb-4` em vez de `pb-3`, `py-3` nos links)

**Estrutura final:**
```
┌─────────────────────┐
│  [KL] Karla Lima    │  ← perfil (acima da linha)
│       Admin · KL    │
├─────────────────────┤  ← border-t
│  ⚙ Configurações    │
│                     │  ← espaço maior
│  → Sair             │
└─────────────────────┘
```

**De** (linhas 55-96):
```tsx
<div className="mt-auto border-t border-sidebar-border">
  {/* User profile block */}
  <div className={`flex items-center gap-3 px-4 py-4 ...`}>
    ...
  </div>
  {/* Actions */}
  <div className={`px-3 pb-3 space-y-0.5 ...`}>
    ...
  </div>
</div>
```

**Para:**
```tsx
{/* User profile - above the line */}
<div className={`mt-auto flex items-center gap-3 px-4 py-4 ${collapsed ? 'justify-center px-2' : ''}`}>
  <div className="h-10 w-10 rounded-lg bg-sidebar-accent ...">KL</div>
  {!collapsed && <div>Karla Lima / Admin · KL Engenharia</div>}
</div>

{/* Divider + Actions */}
<div className="border-t border-sidebar-border">
  <div className={`px-3 py-4 space-y-2 ${collapsed ? 'px-2' : ''}`}>
    ⚙ Configurações
    → Sair
  </div>
</div>
```

