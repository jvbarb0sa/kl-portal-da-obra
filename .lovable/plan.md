

## Melhorar a Tag FCS-STUDIO na Sidebar

### Mudanças

Em ambos os arquivos (`ClientLayout.tsx` e `InternalLayout.tsx`), alterar a div da tag de:

```tsx
<div className="text-[10px] text-center opacity-35 py-2 text-white/40">
  Desenvolvido por FCS-STUDIO
</div>
```

Para:

```tsx
<div className="text-[10px] text-left opacity-30 pt-[50px] pb-4 px-4 text-white/35 tracking-wide">
  Desenvolvido por FCS-STUDIO
</div>
```

- Alinhamento a esquerda (`text-left`) com `px-4` para alinhar com os itens do menu
- Espaço de 50px acima (`pt-[50px]`) entre o botao Sair e a tag
- Opacidade ligeiramente reduzida e tracking wider para um look mais refinado
- No modo colapsado, a tag fica oculta (adicionar `{!collapsed && ...}`) para nao quebrar o layout

### Arquivos

1. `src/layouts/ClientLayout.tsx` — linha 144
2. `src/layouts/InternalLayout.tsx` — linha 158

