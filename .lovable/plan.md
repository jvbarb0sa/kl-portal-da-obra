

## Alterar border-radius global dos botões para 6px

### Mudança

**Arquivo: `src/components/ui/button.tsx`**

Atualizar os valores de `rounded` no `buttonVariants`:

- **Base (cva):** `rounded-[12px]` → `rounded-[6px]`
- **Size sm:** `rounded-[10px]` → `rounded-[6px]`
- **Size lg:** `rounded-[12px]` → `rounded-[6px]`

Todos os três valores convergem para `rounded-[6px]`, simplificando o sistema. Mudança em 3 linhas, arquivo único. Todos os botões do app herdam automaticamente.

