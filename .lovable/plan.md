

## Plano: Corrigir travamento na troca de portal

**Problema raiz identificado**: O `ProtectedRoute` verifica se o usuário TEM a role (`portalRoles.includes(expectedPortal)`) mas nunca sincroniza `activePortal` com o portal atual da rota. Isso causa descompasso: o usuário está em `/client/...` mas `activePortal` ainda pode estar como `internal`, confundindo sidebar, PortalSwitcher e qualquer lógica que dependa de `activePortal`.

Além disso, a página de Login seta `sessionStorage` diretamente (`sessionStorage.setItem`) em vez de usar `setActivePortal()` do contexto, fazendo com que o estado React não atualize.

**Correções**:

1. **`src/components/ProtectedRoute.tsx`** — Adicionar sincronização: quando `portalRoles.includes(expectedPortal)` for true e `activePortal !== expectedPortal`, chamar `setActivePortal(expectedPortal)` para garantir consistência entre rota e estado.

2. **`src/pages/Login.tsx`** (linha ~136) — Trocar `sessionStorage.setItem('active-portal', selectedPortal)` por usar `setActivePortal(selectedPortal)` do `useAuth()`, que já atualiza tanto o state React quanto o sessionStorage.

3. **`src/components/PortalGuard.tsx`** — Arquivo usa chave errada (`portal-role` em vez de `active-portal`) e não é referenciado em nenhum lugar. Pode ser removido ou corrigido. Vou removê-lo pois é código morto.

