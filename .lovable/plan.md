

## Diagnóstico

O erro **"Erro ao criar projeto"** é causado por uma violação de chave estrangeira:

```
insert or update on table "projects" violates foreign key constraint "projects_client_id_fkey"
```

**Causa raiz**: O `CreateClientDialog` usa `addClient()` do `clientStore.ts`, que cria o cliente **apenas na memória local** (nunca persiste no banco). Quando o usuário tenta criar um projeto vinculado a esse cliente, o `client_id` não existe na tabela `clients` do banco — causando o FK error.

O mesmo problema afeta `updateClient` e `deleteClient` em `InternalClients.tsx` — tudo local, nada vai pro banco.

## Plano de Correção

### 1. Criar mutations Supabase para Clients em `useSupabaseMutations.ts`

Adicionar 3 hooks:
- **`useAddClient`** — insere na tabela `clients` via Supabase, com optimistic update
- **`useUpdateClient`** — atualiza no banco
- **`useDeleteClient`** — exclui do banco (com verificação de projetos ativos)

### 2. Atualizar `CreateClientDialog.tsx`

Trocar `addClient()` do store local por `useAddClient().mutate()` do Supabase. Garantir que o `onCreated` recebe o ID real do banco.

### 3. Atualizar `InternalClients.tsx`

Trocar `updateClient()` e `deleteClient()` locais pelas mutations Supabase correspondentes.

### 4. Melhorar tratamento de erro no `useAddProject`

Adicionar log do erro real no `onError` para facilitar debug futuro (hoje mostra toast genérico sem informação).

### Arquivos alterados

- `src/hooks/useSupabaseMutations.ts` — adicionar `useAddClient`, `useUpdateClient`, `useDeleteClient`
- `src/components/CreateClientDialog.tsx` — usar `useAddClient` do Supabase
- `src/pages/internal/InternalClients.tsx` — usar mutations Supabase para edição e exclusão
- `src/hooks/useSupabaseMutations.ts` — melhorar `onError` do `useAddProject` com mensagem descritiva

