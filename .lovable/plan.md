
# Refatorar menu lateral interno com seções categorizadas e badges dinâmicos

## Objetivo
Aplicar no portal interno (`InternalLayout.tsx`) a mesma estrutura visual já implementada no portal cliente: seções categorizadas com labels, badges dinâmicos, barra coral ativa e componente `MenuBadge` reutilizado.

## Estrutura de seções proposta

```text
PRINCIPAL
  Dashboard        
  Projetos          [badge: total projetos]
  Custos           

OPERACIONAL
  Equipe           
  Timeline         
  Usuários         

COMUNICAÇÃO
  Empresas         
  Chat             [badge: unread, coral accent]
  Análises         
```

## Alterações no arquivo `src/layouts/InternalLayout.tsx`

1. **Substituir `baseNavItems` por 3 arrays categorizados** (`principalItems`, `operacionalItems`, `comunicacaoItems`), cada um com `badgeKey` opcional.

2. **Extrair componente `MenuBadge`** — reutilizar a mesma implementação do `ClientLayout` (frosted glass neutral + coral accent).

3. **Extrair componente `SidebarNavItem`** — mesmo padrão do `ClientLayout` com:
   - Barra coral vertical ativa (3px, glow)
   - Gradient de fundo no item ativo
   - Suporte a `badgeCount` e `badgeAccent`

4. **Substituir `ChatUnreadBadge` inline** pelo sistema de `MenuBadge` com `accent=true`, usando `useChatUnreadCount` como fonte do badge count.

5. **Adicionar badges dinâmicos**:
   - **Projetos**: usar `useProjectStore` / `getStoreProjects` para contar projetos
   - **Chat**: usar `useChatUnreadCount` com `accent=true` (coral)

6. **Renderizar 3 `SidebarGroup`** com `SidebarGroupLabel` (PRINCIPAL / OPERACIONAL / COMUNICAÇÃO), cada um com seus itens — replicando o padrão visual do cliente (label `9px`, uppercase, `tracking-[0.1em]`, `rgba(255,255,255,0.4)`).

7. **Manter footer inalterado** (profile block, PortalSwitcher, Configurações, Sair).

## Escopo
- Apenas 1 arquivo editado: `src/layouts/InternalLayout.tsx`
- Sem mudanças no banco de dados ou novas dependências
