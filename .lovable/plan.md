

## Restaurar Tag "Desenvolvido por FCS-STUDIO"

A tag foi removida acidentalmente durante a refatoração do footer da sidebar. Precisa ser restaurada em ambos os portais.

### Arquivos a editar

1. **`src/layouts/ClientLayout.tsx`** — Adicionar de volta a tag FCS-STUDIO após o bloco de ações (antes do `</div>` final do footer), com estilo sutil: `text-[10px]`, `opacity 0.35`, centralizada, padding bottom

2. **`src/layouts/InternalLayout.tsx`** — Mesma adição

### Estilo da tag
```text
Desenvolvido por FCS-STUDIO
```
- `text-[10px] text-center opacity-35 py-2 text-white/40`
- Posicionada no final absoluto da sidebar, após ações e antes do fechamento do `<Sidebar>`

