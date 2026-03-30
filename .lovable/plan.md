

## Refactor Project Creation Wizard — Reliable 3-Step Flow

### Problems identified
1. **No duplicate check** — wizard submits without validating if project name already exists
2. **No submit guard** — `handleConfirm` can fire multiple times (no `isPending` check at call time)
3. **List doesn't update immediately** — `onSuccess` waits 1800ms with a "success" animation before closing, and relies solely on `invalidateQueries` (no optimistic insert)
4. **Project count is static** — `PageHero` reads `projects.length` which only updates after the query refetch lands
5. **CTA says "Criar Obra"** — should say "Criar projeto" per spec
6. **STATUS_LABELS uses old terms** — e.g. "Ativo" instead of "Em andamento"

### Changes — single file each

**1. `src/components/CreateProjectWizard.tsx`**

- **Duplicate name validation**: Accept `existingProjects: Project[]` prop. On step 0 "Próximo", normalize name (`trim().toLowerCase()`) and compare against existing. If match found, set `nameError` state and show inline red message under the name field: *"Já existe um projeto com este nome. Revise o nome ou abra o projeto existente."* Block navigation until resolved. Clear error on name change.
- **Submit guard**: Wrap `handleConfirm` with early return if `addProjectMutation.isPending`. Button already has `disabled={isPending}` but the function itself needs the guard too.
- **Remove success delay**: Remove the `setSuccess(true)` + 1800ms `setTimeout` pattern. On `onSuccess`: immediately close dialog, show toast, call `onCreated`.
- **Fix CTA text**: "Criar projeto" instead of "Criar Obra"
- **Fix STATUS_LABELS**: Use human-centric labels (Em andamento, Aguardando, Atenção necessária, Pausado)
- **Footer cleanup**: Step 0 shows "Cancelar" on left (calls `handleOpenChange(false)`). Steps 1-2 show "Voltar" on left. Right side: "Próximo" or "Criar projeto".

**2. `src/hooks/useSupabaseMutations.ts` (useAddProject)**

- **Optimistic insert**: In `onMutate`, build a temporary `Project` object with `temp-` prefixed ID and insert it into the `['projects']` query cache. Save previous state for rollback.
- **onError rollback**: Restore previous cache state.
- **onSettled**: Always `invalidateQueries(['projects'])` to sync with real data.
- Remove the duplicate `toast.success` from the mutation (wizard already shows its own toast).

**3. `src/pages/internal/InternalProjects.tsx`**

- Pass `projects` as `existingProjects` prop to `CreateProjectWizard`
- Project count in `PageHero` already reads `projects.length` which will update immediately thanks to optimistic cache insert

### What stays the same
- Visual design, step indicator, animations, summary cards
- 3-step structure (Sobre a obra → Planejamento → Revisão)
- CreateClientDialog inline flow

