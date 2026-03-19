

## Adicionar criação de membros da equipe

### Situação atual
`teamMembers` é uma array estática em `src/data/mock.ts`. Não há store reativo nem possibilidade de adicionar novos membros.

### Solução

**1. Criar `src/stores/teamStore.ts`**
- Store reativo (mesmo padrão de `clientStore`/`projectStore` com `useSyncExternalStore`)
- Inicializa com os `teamMembers` do mock
- Exporta: `useTeamStore()`, `addTeamMember()`, `updateTeamMember()`, `deleteTeamMember()`, `getTeamMember(id)`

**2. Atualizar `src/pages/internal/InternalTeam.tsx`**
- Importar do `teamStore` em vez do mock
- Adicionar botão "Novo Membro" no header
- Dialog com campos: Nome, Cargo, E-mail
- Ao submeter, chama `addTeamMember` + toast

**3. Atualizar imports globais**
Substituir `import { teamMembers } from '@/data/mock'` pelo store nos arquivos que usam:
- `src/pages/internal/InternalProjectDetail.tsx` (select de responsável na criação de etapa)
- `src/pages/client/ClientTeam.tsx`
- Qualquer outro arquivo que importe `teamMembers` ou `getTeamMember` do mock

### Campos do dialog
| Campo | Tipo | Obrigatório |
|---|---|---|
| Nome | texto | sim |
| Cargo | texto | sim |
| E-mail | texto | sim |

