

## Restaurar tag "Desenvolvido por FCS-STUDIO"

A tag de crédito foi removida indevidamente. Vou restaurá-la nos dois layouts.

### Mudanças

**1. `src/layouts/InternalLayout.tsx`** (linha 157)
- Substituir `{!collapsed && <div className="h-5" />}` por o bloco completo com o crédito FCS-STUDIO

**2. `src/layouts/ClientLayout.tsx`** (linha 143)
- Mesma substituição

### Formato do bloco (ambos os arquivos)
```tsx
{!collapsed && (
  <div className="px-4 pb-4 pt-2 text-center">
    <p style={{ fontSize: 9, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.04em' }}>
      Desenvolvido por
    </p>
    <p style={{ fontSize: 10, fontWeight: 600, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.02em' }}>
      FCS-STUDIO
    </p>
  </div>
)}
```

### Arquivos a editar (2)
1. `src/layouts/InternalLayout.tsx`
2. `src/layouts/ClientLayout.tsx`

