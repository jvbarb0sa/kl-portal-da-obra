

## Quebrar a Dependência Circular: Empresa → Projeto → Usuário

**Problema**: Para criar um projeto, é preciso selecionar uma empresa (cliente). Mas não existe nenhum fluxo para criar empresas — elas são apenas dados mock fixos. O wizard de convite de usuário também exige empresa e projeto. Resultado: dependência circular.

**Solução**: Criar um fluxo independente de cadastro de empresas e ajustar a ordem de criação.

### Mudanças

**1. Criar `clientStore.ts`** — store reativo para empresas (mesmo padrão do `projectStore` e `userStore`)
- Estado inicial com os clients do mock
- Funções: `addClient`, `updateClient`, `deleteClient`
- Hook `useClientStore()`

**2. Criar diálogo "Nova Empresa"** (`CreateClientDialog.tsx`)
- Campos: nome do contato, empresa, email, telefone
- Pode ser aberto de qualquer lugar que precise de uma empresa

**3. Atualizar `InternalProjects.tsx`**
- No select de cliente do diálogo de novo projeto, adicionar botão "Nova empresa" que abre o `CreateClientDialog`
- Após criar a empresa, selecioná-la automaticamente no formulário

**4. Atualizar `InviteUserWizard.tsx`**
- O CTA "Nova empresa" (step 1) abre o `CreateClientDialog` em vez de ser um botão inerte
- Após criar a empresa, selecioná-la automaticamente no wizard

**5. Atualizar `InternalUsers.tsx` e demais imports**
- Trocar imports de `clients` do mock para usar o `useClientStore()`

**6. Atualizar `data/mock.ts` e demais arquivos que importam `clients`**
- Manter o mock como seed inicial, mas consumir via store para que novos clientes apareçam em todo o app

### Detalhes técnicos

- O `CreateClientDialog` recebe `open`, `onOpenChange` e `onCreated(clientId)` como props
- O `clientStore` segue o padrão `useSyncExternalStore` já usado nos outros stores
- Todos os arquivos que fazem `import { clients } from '@/data/mock'` passam a usar `useClientStore()` ou `getStoreClients()`

