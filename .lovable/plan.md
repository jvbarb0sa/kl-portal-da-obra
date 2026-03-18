

## Plano: Adicionar checklist opcional dentro de cada etapa

### Alterações

**1. `src/types/index.ts`** — Adicionar interface `ChecklistItem` e campo opcional em `Stage`:
```ts
export interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

// Em Stage:
checklist?: ChecklistItem[];
```

**2. `src/data/mock.ts`** — Adicionar checklists nos stages que fazem sentido (etapas in_progress e completed). Exemplos:
- s3 (Alvenaria, in_progress): 4 itens, 2 concluídos
- s1, s2 (completed): todos concluídos
- s4, s5 (pending): sem checklist

**3. `src/pages/internal/InternalProjectDetail.tsx`** — Expandir `StagesTab`:
- Cada stage row que tem checklist mostra um contador compacto inline (ex: "3/5 itens")
- Ao clicar na row, expande (collapsible) mostrando os itens do checklist com checkboxes
- Usa o componente `Checkbox` existente e o padrão visual `divide-y` já presente
- Stages sem checklist ficam como estão (não expandem)

### O que NÃO muda
- Nenhum componente visual novo — usa Checkbox e Collapsible existentes
- Padrão de espaçamento, tipografia e cores mantido
- Nenhuma alteração no client-side (checklist é funcionalidade interna)

