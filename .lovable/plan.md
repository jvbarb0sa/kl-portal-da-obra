

## Diagnóstico: Criação de Equipe e Etapas

### Problemas Identificados

**1. Membro da equipe desaparece após reload (0 membros)**
O código anterior usava apenas store local. O código novo (mutation Supabase) foi aplicado, mas o `handleSubmit` fecha o dialog imediatamente sem esperar o resultado da mutation. Se falhar silenciosamente, o membro não persiste.

**2. "Erro ao criar etapa" — FK constraint**
A tabela `stages` tem `leader_id TEXT NOT NULL REFERENCES public.team_members(id)`. Se o membro não foi salvo no banco (porque o insert falhou ou usou o código antigo), o `leader_id` não existe e o INSERT da etapa falha com erro de foreign key.

**3. Falta de feedback de erro detalhado**
Ambas as mutations mostram toasts genéricos sem logar o erro real, dificultando o diagnóstico.

### Correções

#### 1. `src/pages/internal/InternalTeam.tsx` — Esperar resultado da mutation
- Mover `setOpen(false)` e reset dos campos para o callback `onSuccess` da mutation, garantindo que o dialog só fecha se o insert realmente funcionou.

#### 2. `src/pages/internal/InternalProjectDetail.tsx` — Melhorar StagesTab
- No `handleSubmit` da `StagesTab`, adicionar callback `onError` que loga o erro real no console e mostra toast com a mensagem do banco.
- Mover `setOpen(false)` para `onSuccess` da mutation.

#### 3. `src/hooks/useSupabaseMutations.ts` — Logar erros reais
- No `useAddTeamMember` e `useAddStage`, adicionar `console.error` no `onError` para capturar o erro real do banco.

#### 4. `src/pages/internal/InternalProjectDetail.tsx` — Fallback para dropdown vazio
- Se `getTeamMembers()` retorna vazio, mostrar mensagem no Select indicando que é preciso adicionar membros na página de Equipe primeiro.

### Arquivos modificados
- `src/pages/internal/InternalTeam.tsx`
- `src/pages/internal/InternalProjectDetail.tsx`
- `src/hooks/useSupabaseMutations.ts`

