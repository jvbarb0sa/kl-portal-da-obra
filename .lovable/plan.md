

## Correções: Login, Sidebar e Onboarding

### Problemas identificados

1. **Toggle Cliente/Equipe no Login**: Desnecessário — o sistema já detecta os roles do usuário automaticamente após login. Remover.
2. **Nome hardcoded na sidebar**: `InternalLayout` mostra "Karla Lima" e `ClientLayout` mostra "Ricardo Almeida" fixos. Precisa usar `profile` do `AuthProvider`.
3. **Onboarding não apareceu para João**: O onboarding usa `localStorage` com chave fixa (`internal-onboarding-done` / `client-onboarding-done`). Se qualquer usuário já completou, a flag fica setada para todos no mesmo navegador. A chave precisa incluir o `user.id`.

### Alterações

**1. `src/pages/Login.tsx`**
- Remover o state `role` e o bloco do toggle (linhas 144-167)
- No `handleSubmit`, remover `setActivePortal(role)` — o `AuthProvider` já resolve o portal ativo baseado nos roles do banco
- No signup, usar `account_type: 'client'` como default (ou remover signup se não for necessário)

**2. `src/layouts/InternalLayout.tsx`**
- Importar `useAuth` (já importa)
- Substituir "Karla Lima" e "KL" por `profile?.full_name` e iniciais dinâmicas
- Substituir texto "Admin · KL Engenharia Elétrica LTDA" por `profile?.title` ou similar

**3. `src/layouts/ClientLayout.tsx`**
- Substituir "Ricardo Almeida" e "RA" por dados do `profile` via `useAuth()`
- Substituir "Almeida Inc." por `profile?.title`

**4. `src/components/InternalOnboarding.tsx`**
- Mudar `STORAGE_KEY` de fixo para incluir o `user.id`: `internal-onboarding-done-${user.id}`
- Importar `useAuth` e usar `user.id` na chave

**5. `src/components/ClientOnboarding.tsx`**
- Mesmo padrão: `client-onboarding-done-${user.id}`

