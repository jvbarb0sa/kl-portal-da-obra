

## Plano: Integrar /activate com userStore

### Mudanças

#### 1. `src/stores/userStore.ts` — Nova função `activateUser`

Adicionar `activateUserByToken(token: string, data: { name, role })`:
- O token é o `id` do usuário (simulado, como já usado no "Copiar link" da página de usuários)
- Busca o usuário pelo id no array
- Se não encontrado ou status !== `invited`, retorna `null`
- Se encontrado, atualiza: name, role, status → `active`, activatedAt → data atual
- Retorna o usuário atualizado

Adicionar também `findUserByToken(token: string)` para pré-carregar dados no form.

#### 2. `src/pages/Activate.tsx` — Conectar ao store

- Ler `token` da URL via `useSearchParams`
- Usar `findUserByToken` para buscar o usuário convidado
- Se token inválido ou usuário não encontrado/não invited: mostrar mensagem de erro ("Convite inválido ou já utilizado") com botão para ir ao login
- Se válido: pré-preencher nome e cargo do form com dados existentes do usuário
- No submit: chamar `activateUserByToken(token, { name, role })` em vez de só salvar no localStorage
- Manter todas as validações existentes e visual idêntico

### Arquivos

| Arquivo | Ação |
|---------|------|
| `src/stores/userStore.ts` | Editar — add `activateUserByToken`, `findUserByToken` |
| `src/pages/Activate.tsx` | Editar — integrar com store via token |

