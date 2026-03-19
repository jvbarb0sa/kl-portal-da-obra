

## Corrigir exibição do cliente na listagem de projetos

### Problema

A função `getClient()` em `src/data/mock.ts` busca na array estática original de clientes. Quando um novo cliente é criado pelo `clientStore` (via `addClient`), ele só existe na array reativa do store — a função `getClient()` nunca o encontra.

### Solução

Criar uma função `getClient` no `clientStore` que busca na array reativa, e substituir todas as importações de `getClient` do mock por essa versão.

### Arquivos a alterar

| Arquivo | Mudança |
|---|---|
| `src/stores/clientStore.ts` | Adicionar `export function getClient(id: string)` que busca em `clients` do store |
| `src/pages/internal/InternalProjects.tsx` | Importar `getClient` do clientStore em vez do mock |
| `src/pages/internal/InternalDashboard.tsx` | Idem |
| `src/pages/internal/InternalProjectDetail.tsx` | Idem |
| `src/pages/client/ClientProjects.tsx` | Idem |
| `src/pages/client/ClientProjectDetail.tsx` | Idem |

Substituição direta de imports, sem mudança de lógica.

