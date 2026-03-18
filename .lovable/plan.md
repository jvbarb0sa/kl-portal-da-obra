

## Plano: Redesenhar header da sidebar com layout empilhado

O logo completo com wordmark + separador + "Portal do Cliente" lado a lado nao cabe em 280px. Solucao: empilhar verticalmente.

### Layout proposto

```text
┌──────────────────────────┐
│  [Logo KL ENGENHARIA]    │
│   Portal do Cliente      │
├──────────────────────────┤
│  Obras                   │
│  Documentos              │
│  Chamadas                │
```

### Alteracoes em `src/layouts/ClientLayout.tsx`

**Header (linhas 17-21):**
- Mudar de `flex items-center gap-3` (horizontal) para `flex flex-col items-start gap-1` (vertical)
- Aumentar altura de `h-20` para `h-auto` com `py-5 px-6`
- Logo: `h-8` para caber bem
- Remover separador `|`
- "Portal do Cliente": `text-xs uppercase tracking-wider text-muted-foreground` como subtitulo abaixo do logo

### Alteracoes em `src/layouts/InternalLayout.tsx`
- Aplicar mesmo padrao com "Hub da Obra" como subtitulo

