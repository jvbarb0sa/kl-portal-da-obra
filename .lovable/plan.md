

## Tornar as páginas de perfil dinâmicas com dados reais do usuário logado

### Problema atual
Ambas as páginas de perfil (`InternalProfile` e `ClientProfile`) usam dados hardcoded. Não existe tabela `profiles` no banco — os dados do usuário estão apenas em `auth.users.raw_user_meta_data` (com `full_name`, `title`, etc. inconsistentes entre contas).

### Solução

**1. Criar tabela `profiles` no banco**
Tabela para armazenar dados editáveis do perfil, vinculada ao `auth.users.id`:
- `id` (uuid, PK, referência a `auth.users`)
- `full_name`, `title` (cargo), `phone`, `avatar_url`
- `created_at`, `updated_at`

RLS: cada usuário só lê/edita o próprio perfil. Trigger para criar perfil automaticamente ao criar conta (pré-populando com `raw_user_meta_data`).

Migração também faz backfill dos usuários existentes.

**2. Atualizar `AuthProvider`**
Expor dados do perfil (`profile`) no contexto de autenticação, buscando da tabela `profiles` junto com os roles. Incluir função `refreshProfile()` para re-fetch após edição.

**3. Refatorar `InternalProfile` e `ClientProfile`**
- Substituir dados hardcoded por `useAuth().profile` + `useAuth().user.email`
- No "Salvar", fazer `supabase.from('profiles').update(...)` + upload de avatar para `company-assets/avatars/{userId}`
- "Alterar Senha" usa `supabase.auth.updateUser({ password })`
- Empresa e projetos vinculados continuam buscando dos stores existentes

### Arquivos a alterar
- **Nova migração SQL** — tabela `profiles` + RLS + trigger + backfill
- **`src/components/AuthProvider.tsx`** — adicionar `profile` ao contexto
- **`src/pages/internal/InternalProfile.tsx`** — dados dinâmicos + persistência
- **`src/pages/client/ClientProfile.tsx`** — mesma refatoração

