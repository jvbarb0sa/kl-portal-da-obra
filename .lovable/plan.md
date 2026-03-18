

## Plano: Página de Gestão de Usuários (/internal/users)

### Resumo

Criar uma página completa de gestão de usuários no painel interno com tabela de usuários, criação de convites, edição de status e vinculação a empresas/projetos. Dados mock no store dedicado.

### Modelo de Dados

Novo type `SystemUser` em `src/types/index.ts`:
- id, name, email, role (cargo), phone
- companyId (referência ao client/empresa)
- projectIds: string[] (projetos vinculados)
- status: `'invited' | 'active' | 'suspended' | 'revoked'`
- invitedAt, activatedAt?

Novo type `UserStatus = 'invited' | 'active' | 'suspended' | 'revoked'`

### Store

Novo `src/stores/userStore.ts` (mesmo padrão do projectStore):
- Array de `SystemUser` com dados mock iniciais (baseados nos clients existentes + alguns extras)
- Mutations: `addUser`, `updateUser`, `updateUserStatus`, `deleteUser`
- Hook `useUserStore()`

### Mock Data

Usuários mock baseados nos clientes existentes (Ricardo, Fernanda, Marcos) + 2 extras, com status variados (active, invited, suspended).

### Página

`src/pages/internal/InternalUsers.tsx`:

**Header**: Título "Gestão de Usuários" + contagem + botão "Convidar Usuário"

**Filtros**: Tabs por status (Todos, Convidados, Ativos, Suspensos, Revogados) com contadores

**Tabela**: Nome, Email, Cargo, Empresa, Projetos vinculados (badges), Status (StatusBadge), Data convite, Ações (DropdownMenu)

**Ações por linha**:
- Editar — Dialog com form (nome, email, cargo, empresa via Select dos clients, projetos via checkboxes)
- Alterar status — submenu com opções de status
- Copiar link de ativação — simula copiar `/activate?token=xxx`
- Excluir — AlertDialog de confirmação

**Dialog de Convite**: Form com nome, email, cargo, empresa (Select), projetos (checkboxes multi-select), botão "Enviar Convite" → cria user com status `invited`

### Navegação

- Adicionar item "Usuários" (icon: UserCog) ao `navItems` no `InternalLayout.tsx`
- Adicionar rota `/internal/users` no `App.tsx`

### StatusBadge

Adicionar os 4 status de usuário ao `statusConfig` no `StatusBadge.tsx`:
- invited: azul
- active: verde (reusa active)
- suspended: amarelo/warning
- revoked: vermelho (reusa lost)

### Arquivos

| Arquivo | Ação |
|---------|------|
| `src/types/index.ts` | Editar — add UserStatus, SystemUser |
| `src/stores/userStore.ts` | Criar — store com mock data e mutations |
| `src/pages/internal/InternalUsers.tsx` | Criar — página completa |
| `src/layouts/InternalLayout.tsx` | Editar — add nav item |
| `src/App.tsx` | Editar — add rota |
| `src/components/StatusBadge.tsx` | Editar — add status de usuário |

