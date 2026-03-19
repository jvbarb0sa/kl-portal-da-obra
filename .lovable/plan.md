

## Switcher de Portal (Cliente ↔ Equipe Interna)

Adicionar um botão compacto nas sidebars de ambos os layouts que permite alternar entre portais sem logout. Visível apenas para usuários com ambos os roles (`portalRoles.length > 1`).

### Implementação

**1. Criar componente `PortalSwitcher`** (`src/components/PortalSwitcher.tsx`)
- Usa `useAuth()` para ler `portalRoles` e `activePortal`
- Se `portalRoles.length <= 1`, retorna `null` (não renderiza)
- Renderiza um botão com ícone `ArrowLeftRight` + texto "Ir para {outro portal}"
- No click: chama `setActivePortal(outroRole)` e navega para a rota raiz do outro portal (`/client/projects` ou `/internal/dashboard`)

**2. Inserir o `PortalSwitcher` em ambos os layouts**
- **`InternalLayout.tsx`**: Antes do botão "Configurações" na seção inferior da sidebar
- **`ClientLayout.tsx`**: Antes do botão "Configurações" na seção inferior da sidebar

### Arquivos a alterar
- **Novo:** `src/components/PortalSwitcher.tsx`
- **Editar:** `src/layouts/InternalLayout.tsx` — importar e inserir o switcher
- **Editar:** `src/layouts/ClientLayout.tsx` — importar e inserir o switcher

