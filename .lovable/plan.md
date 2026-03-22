
## Plano: Nome de Exibição dinâmico nas Configurações

**Problema**: O campo "Nome de Exibição" está hardcoded como `'Ricardo Almeida'` no ClientSettings. Deveria puxar o nome real do perfil do usuário logado (definido no onboarding).

**Alterações**:

1. **`src/pages/client/ClientSettings.tsx`**
   - Importar `useAuth` do AuthProvider
   - Inicializar `displayName` com `profile?.full_name ?? ''` em vez de string fixa
   - Usar `useEffect` para sincronizar quando o profile carregar

O campo continuará editável para o usuário poder alterar, mas o valor inicial será sempre o nome real do perfil autenticado.
