

## Criar contas com acesso duplo (Cliente + Equipe Interna)

### Situação atual
Cada usuário tem **uma única role** na tabela `user_roles`. O `AuthProvider.fetchRole()` usa `.maybeSingle()` e retorna apenas um role. O login redireciona com base nesse role fixo.

Para que Lucas e João acessem **ambos os portais**, precisamos:

### Mudanças necessárias

**1. Criar as duas contas via Supabase Auth** (signup programático ou SQL)
- Lucas Lessa — `lucas@klengenharia.com.br` / senha definida
- João Victor — `joao@klengenharia.com.br` / senha definida

**2. Atribuir AMBOS os roles a cada usuário**
Inserir duas linhas em `user_roles` por usuário: uma `client` e uma `internal`. A constraint `unique(user_id, role)` permite isso.

**3. Atualizar `AuthProvider.fetchRole()`**
Mudar de `.maybeSingle()` para `.select('role')` retornando array. Se o usuário tem ambos os roles, armazenar `portalRole` como array ou como o role selecionado no login.

**4. Atualizar fluxo de Login**
Quando o usuário tem ambos os roles, usar o **toggle Cliente/Equipe Interna** que já existe na tela de login para determinar qual portal abrir. Após login, verificar se o role selecionado está entre os roles do usuário.

**5. Atualizar `ProtectedRoute`**
Permitir acesso se o usuário possui o role esperado (não apenas se é o único role).

### Arquivos a alterar
- **Nova migração SQL** ou edge function para criar as contas e inserir roles duplos
- **`src/components/AuthProvider.tsx`** — `fetchRole` retorna array de roles; contexto expõe `portalRoles: PortalRole[]` + `activePortal`
- **`src/pages/Login.tsx`** — após login, usar o toggle selecionado para definir `activePortal` (salvar em sessionStorage ou state)
- **`src/components/ProtectedRoute.tsx`** — checar se `expectedPortal` está no array de roles do usuário

### Credenciais finais
| Nome | Email | Senha | Roles |
|------|-------|-------|-------|
| Lucas Lessa (CEO) | lucas@klengenharia.com.br | Kl@2026! | client + internal |
| João Victor (CMO/CTO) | joao@klengenharia.com.br | Kl@2026! | client + internal |

