

# Plano: Edição completa de usuários

## Objetivo
Adicionar ação **"Editar usuário"** no menu de cada linha em `/internal/users`, permitindo alterar todos os dados do usuário (perfil, tipo de conta, vínculos, papel) — incluindo conversão entre Cliente ↔ Equipe Interna e ajuste de quais projetos/empresas ele acessa.

## Escopo do que será editável

**Perfil (tabela `profiles`):**
- Nome completo, Cargo/Título, Telefone, Avatar URL

**Tipo de conta (tabela `user_roles`):**
- Cliente ↔ Interno (toggle) — converte papel global

**Vínculo cliente (tabela `client_users`) — só quando tipo = Cliente:**
- Empresa (clientId)
- Papel no portal (contato_principal / acompanhante / aprovador / observador)
- Projetos acessíveis (multi-select dentro da empresa)
  - *Nota: hoje o vínculo é por `client_id` (acesso a todos projetos do cliente). Vamos manter essa semântica — para granularidade por projeto, seria preciso uma tabela `user_projects` nova; isso é uma escolha que pergunto abaixo.*

**Status:**
- Já existe (suspender / reativar) — manter no mesmo menu

## Mudanças

### 1. Edge Function `supabase/functions/manage-user/index.ts`
Adicionar action `"update"` ao schema Zod com payload:
```ts
{
  action: "update",
  userId: uuid,
  profile?: { fullName, title, phone, avatarUrl },
  accountType?: "client" | "internal",
  clientLink?: { clientId, portalRole } | null  // null = remover vínculo (caso vire interno)
}
```
Lógica:
- Update em `profiles` (campos enviados)
- Se `accountType` mudou → DELETE em `user_roles` do user + INSERT do novo role (ou usar uma RPC `set_user_role` security definer; hoje INSERT/UPDATE/DELETE em `user_roles` estão negados via RLS, mas a edge function usa `service_role`, então funciona)
- Se `accountType` = "internal" → remover registros de `client_users` desse user
- Se `accountType` = "client" e `clientLink` enviado → upsert em `client_users` (delete antigos, insert novo)
- Manter validações: caller é interno, JWT válido, Zod, prevenir auto-rebaixamento (se callerId === userId e tentar mudar accountType de internal→client, bloquear)

### 2. Novo componente `src/components/users/EditUserDialog.tsx`
Dialog (não Drawer — segue regra do projeto) com tabs ou seções:
- **Dados pessoais**: Nome, Cargo, Telefone, Avatar URL
- **Acesso**: Tipo de conta (radio Interno/Cliente) — ao escolher Cliente mostra Empresa (Select de `clients`) + Papel no portal (Select)
- Aviso visual quando converter Interno → Cliente (perde acesso global) ou vice-versa
- Botão "Salvar" → invoca edge function action `update`

### 3. Hook `src/hooks/useManagedUsers.ts`
Adicionar `useUpdateManagedUser()` mutation que chama a edge function e invalida `['managed-users']`.

### 4. `src/pages/internal/InternalUsers.tsx`
- Importar `EditUserDialog` e adicionar state `editTarget: ManagedUser | null`
- Adicionar item **"Editar"** no `UserActionMenu` (acima de "Suspender") com ícone `Pencil`
- Renderizar `<EditUserDialog user={editTarget} ... />` no fim da página

## Diagrama de fluxo
```text
[Linha do usuário] → menu (...) → "Editar"
        ↓
[EditUserDialog]
   Dados | Acesso
        ↓ Salvar
[useUpdateManagedUser] → edge function action="update"
        ↓ service_role
   profiles UPDATE
   user_roles DELETE+INSERT (se mudou)
   client_users DELETE+INSERT (se mudou)
        ↓
React Query invalida → tabela atualiza

```

## Decisões a confirmar
<lov-tool-use id="toolu_vrtx_01CQPCXzUpw8Ve4vCmygMtCR" name="questions--ask_questions" requires-approval="true" integration-id="questions" data="{\"questions\": [{\"header\":\"Granularidade de projeto\",\"question\":\"Acesso a projetos específicos para usuários cliente?\",\"options\":[{\"label\":\"Manter por empresa (atual)\",\"description\":\"Cliente vê todos os projetos da empresa vinculada. Simples e já funciona com o RLS atual.\"},{\"label\":\"Adicionar seleção por projeto\",\"description\":\"Criar tabela user_projects e ajustar RLS/função accessible_project_ids para filtrar por projetos selecionados. Mais trabalho, mais granular.\"}]},{\"header\":\"Trocar email\",\"question\":\"Permitir alterar o e-mail de login do usuário?\",\"options\":[{\"label\":\"Não, e-mail é fixo\",\"description\":\"Mais seguro. Para trocar, deletar e reconvidar.\"},{\"label\":\"Sim, com confirmação\",\"description\":\"Edge function chama auth.admin.updateUserById({email}). Gera nova confirmação por e-mail.\"}]}]}">
</lov-tool-use>
<lov-plan>

# Plano: Edição completa de usuários

## Objetivo
Adicionar ação **"Editar usuário"** no menu de cada linha em `/internal/users`, permitindo alterar todos os dados — perfil, tipo de conta (Cliente ↔ Interno), empresa vinculada e papel no portal.

## Escopo do que será editável

**Perfil** (`profiles`): Nome, Cargo/Título, Telefone, Avatar URL.

**Tipo de conta** (`user_roles`): toggle Cliente ↔ Interno. Ao virar Interno, ganha acesso a tudo (RLS via `has_role`); ao virar Cliente, fica restrito à empresa vinculada.

**Vínculo cliente** (`client_users`) — só quando tipo = Cliente:
- Empresa (Select de `clients`)
- Papel no portal (contato_principal / acompanhante / aprovador / observador)

**Status**: já existe (suspender/reativar) — mantém no mesmo menu.

> Nota: o acesso a projetos hoje é por empresa (todos os projetos do `client_id`). Para granularidade por projeto seria preciso uma tabela nova `user_projects` + ajuste em `accessible_project_ids`. Vou manter a semântica atual; se quiser por-projeto, me avise antes de aprovar.

## Mudanças

### 1. Edge function `manage-user/index.ts`
Nova action `"update"` no Zod schema:
```ts
{ action: "update", userId,
  profile?: { fullName, title, phone, avatarUrl },
  accountType?: "client" | "internal",
  clientLink?: { clientId, portalRole } | null }
```
Lógica (usa `service_role`, contorna RLS de `user_roles`):
- UPDATE em `profiles`
- Se mudou `accountType`: DELETE + INSERT em `user_roles`
- Se virou interno: DELETE em `client_users` desse user
- Se cliente + `clientLink`: substitui vínculos em `client_users`
- Bloqueio: caller não pode rebaixar a si mesmo de internal→client

### 2. Novo `src/components/users/EditUserDialog.tsx`
Dialog (não Drawer) com duas seções:
- **Dados pessoais**: Nome, Cargo, Telefone, Avatar URL
- **Acesso**: radio Interno/Cliente; quando Cliente → Empresa + Papel
- Aviso visual ao converter tipo de conta
- Botão Salvar → invoca a edge function

### 3. `src/hooks/useManagedUsers.ts`
Adicionar `useUpdateManagedUser()` (mutation + invalidate `['managed-users']` + toast).

### 4. `src/pages/internal/InternalUsers.tsx`
- State `editTarget: ManagedUser | null`
- Item **"Editar"** com ícone `Pencil` no topo do `UserActionMenu` (desktop e mobile)
- Renderizar `<EditUserDialog />` no fim da página

## Fluxo
```text
Linha → menu (...) → "Editar"
   ↓
EditUserDialog [Dados | Acesso] → Salvar
   ↓
useUpdateManagedUser → edge function action="update"
   ↓ service_role
profiles UPDATE
user_roles DELETE+INSERT (se mudou)
client_users DELETE+INSERT (se mudou)
   ↓
React Query invalida → tabela atualiza
```

## Arquivos
- `supabase/functions/manage-user/index.ts` (modificar)
- `src/hooks/useManagedUsers.ts` (modificar)
- `src/components/users/EditUserDialog.tsx` (novo)
- `src/pages/internal/InternalUsers.tsx` (modificar)

