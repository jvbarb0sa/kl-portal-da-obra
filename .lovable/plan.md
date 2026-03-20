

## Diagnóstico

O problema raiz: **AuthProvider bloqueia a renderização de TODOS os filhos** (incluindo a página de Login) enquanto carrega os roles do usuário. Após o `signInWithPassword` funcionar:

1. `onAuthStateChange` seta o `user` → `rolesLoaded` vira `false` → `loading = true`
2. AuthProvider substitui Login por um spinner ("Verificando autenticação...")
3. Login é **desmontado** — perde todo estado local (incluindo `loginState`)
4. Quando roles carregam, Login **remonta** com estado fresco — mas `selectedPortal` reseta para `'client'`
5. Se a query de roles demora ou falha silenciosamente (timeout de conexão observado nos logs), o spinner fica para sempre

## Plano de Correção

### 1. AuthProvider: remover o gate de loading

Atualmente AuthProvider retorna um spinner ao invés dos filhos quando `loading=true`. Mudar para **sempre renderizar children** via `AuthContext.Provider`, passando `loading` pelo contexto. Componentes individuais decidem o que mostrar.

### 2. ProtectedRoute: assumir o loading gate

Mover a lógica de loading para ProtectedRoute — exibir spinner enquanto `loading=true`, redirecionar para `/login` quando `loading=false && !user`.

### 3. Login: simplificar fluxo de redirect

- Remover o `setTimeout` de 400ms (causa atraso desnecessário)
- Navegar direto no `useEffect` quando `user` e `portalRoles` estão disponíveis
- Não depender de remount — o componente nunca será desmontado durante o auth flow

### 4. Retry na query de roles

Adicionar retry (1x) no fetch de roles dentro do AuthProvider para cobrir timeouts de conexão transitórios.

### Arquivos alterados

- `src/components/AuthProvider.tsx` — remover loading gate, adicionar retry
- `src/components/ProtectedRoute.tsx` — adicionar check de loading
- `src/pages/Login.tsx` — simplificar redirect, remover setTimeout

