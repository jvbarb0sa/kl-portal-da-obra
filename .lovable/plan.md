

## Corrigir acesso aos painéis — race condition no AuthProvider

### Problema identificado
O `onAuthStateChange` no `AuthProvider` usa `await handleUser(...)` dentro do callback. Conforme documentação do Supabase, callbacks assíncronos nesse listener podem causar deadlocks ou bloquear o processamento de eventos auth. Isso faz com que:
1. O login completa com sucesso
2. O `onAuthStateChange` dispara mas o `await` bloqueia
3. `portalRoles` fica `[]` quando o `ProtectedRoute` renderiza
4. O usuário é redirecionado de volta ao `/login` ou vê "Área incorreta"

### Solução
Refatorar o `AuthProvider` para **não usar `await`** dentro do `onAuthStateChange`. Em vez disso, usar o padrão recomendado:
- O listener apenas atualiza o `user` de forma síncrona
- Um `useEffect` separado, dependente de `user`, busca roles e profile

**Arquivo: `src/components/AuthProvider.tsx`**
- Remover `await` do callback de `onAuthStateChange` — apenas setar `user` e um flag `sessionReady`
- Mover a lógica de fetch de roles/profile para um `useEffect` que observa `user`
- Manter `getSession()` para a inicialização, mas também sem bloquear o listener
- Garantir que `loading` só fica `false` após roles serem carregados

Nenhum outro arquivo precisa mudar.

