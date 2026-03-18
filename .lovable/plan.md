

## Plano: Ajustar logo e texto nos headers

Referência visual do usuário: logo média/grande, sem "KL", apenas `| Hub da Obra`.

### Alterações

**1. `src/pages/Login.tsx`**
- Linha 31-38 (branding desktop): aumentar logo para `h-12`, remover texto "KL", manter `| Hub da Obra`
- Linha 53-54 (mobile): aumentar logo para `h-10`, texto apenas `| Hub da Obra`

**2. `src/layouts/ClientLayout.tsx`**
- Sidebar header: aumentar logo para `h-10`, remover "KL", manter `| Hub da Obra`

**3. `src/layouts/InternalLayout.tsx`**
- Sidebar header (linha 28-34): aumentar logo para `h-10`, remover "KL", manter `| Hub da Obra`

Em todos os casos, o padrão será:
```
<img src={logoDark} className="h-10" />  +  <span>|</span> <span>Hub da Obra</span>
```

