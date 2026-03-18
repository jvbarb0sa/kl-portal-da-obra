

## Plano: Conectar autenticação mock entre Activate e Login

### Problema

- A ativação coleta senha mas não a salva no store
- O login aceita qualquer valor e não valida contra usuários existentes
- Não há verificação de status (suspended/revoked não são bloqueados)

### Mudanças

#### 1. `src/types/index.ts` — Adicionar campo `password` ao `SystemUser`

Adicionar `password?: string` ao type. Usuários invited não têm senha; após ativação, sim.

#### 2. `src/stores/userStore.ts` — Salvar senha na ativação + função de login

- `activateUserByToken`: receber `password` no payload e salvar no usuário
- Nova função `authenticateUser(email, password)`: busca usuário por email, verifica senha, verifica status (`active`). Retorna o usuário ou `null`
- Usuários mock ativos (u1, u2) ganham senhas pré-definidas (ex: `'123456'`) para teste

#### 3. `src/pages/Activate.tsx` — Passar senha para o store

- Alterar chamada de `activateUserByToken` para incluir `password`

#### 4. `src/pages/Login.tsx` — Validar credenciais contra o store

- Importar `authenticateUser` do userStore
- No submit: chamar `authenticateUser(email, password)`
- Se retornar `null`: toast "Credenciais inválidas ou conta inativa"
- Se válido: navegar conforme role toggle (client/internal)
- Remover o toggle Cliente/Equipe Interna — determinar automaticamente pelo `companyId` do usuário (ou manter toggle, decisão menor)

### Arquivos

| Arquivo | Ação |
|---------|------|
| `src/types/index.ts` | Editar — add `password?: string` |
| `src/stores/userStore.ts` | Editar — salvar senha, add `authenticateUser` |
| `src/pages/Activate.tsx` | Editar — passar senha ao store |
| `src/pages/Login.tsx` | Editar — validar login contra store |

### Nota

Isso é autenticação mock (client-side, sem backend). Senhas ficam em memória no store. Quando Supabase for integrado, será substituído por auth real.

