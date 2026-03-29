

## Refatorar Footer da Sidebar (ambos portais)

### Problemas identificados na imagem
1. **Bloco de perfil** colado no bloco de ações sem separação visual clara
2. **PortalSwitcher** tem `py-1.5` enquanto os outros itens têm `py-2` — desalinhamento vertical
3. **"Desenvolvido por FCS-STUDIO"** deveria ter sido removido (memory confirma), mas ainda está presente
4. **Espaçamentos internos** inconsistentes — `px-3 pt-2` no bloco de ações mas `px-4 py-3.5` no perfil
5. **Gap entre ícone e texto** é `gap-[9px]` no PortalSwitcher mas `gap-[9px]` nos outros — OK, mas o padding vertical está diferente

### Solução

Reorganizar o footer em dois blocos visuais limpos com espaçamento uniforme:

**Bloco 1 — Perfil** (link para profile)
- Avatar 34px + nome/cargo
- Padding `px-4 py-3` uniforme
- Separador superior `border-t` com `rgba(255,255,255,0.08)`

**Bloco 2 — Ações** (PortalSwitcher + Configurações + Sair)
- Separador sutil entre perfil e ações: `border-t rgba(255,255,255,0.06)`
- Todos os itens com `py-1.5 px-3 gap-2.5` uniformes
- Padding do container: `px-2 py-2`

**Bloco 3 — Remover "Desenvolvido por FCS-STUDIO"** completamente

### Arquivos a editar

1. **`src/layouts/ClientLayout.tsx`** (linhas 92-153)
   - Reestruturar footer: perfil com borda top, ações com borda top sutil, remover FCS-STUDIO
   - Uniformizar padding e gap

2. **`src/layouts/InternalLayout.tsx`** (linhas 106-167)
   - Mesma reestruturação

3. **`src/components/PortalSwitcher.tsx`** (linha 26)
   - Alinhar `py-1.5` → `py-2` para consistência com Configurações/Sair

### Resultado esperado
Footer limpo, bem espaçado, com hierarquia visual clara: perfil em cima, ações embaixo separadas por linha sutil, sem assinatura de terceiros.

