

# Unificar Perfil + Configurações em "Minha conta"

Inspirado nas referências (Clinic Up), o fluxo atual separa Perfil e Configurações em 2 páginas distintas. A proposta unifica tudo em uma única página "Minha conta" com 3 abas, seguindo o layout limpo das imagens de referência.

## Arquitetura da nova página

Layout com título "Minha conta" no topo + 3 abas com underline azul (estilo referência):

### Aba 1 — Minha conta
- **Foto de perfil**: Avatar atual + texto "Envie a foto" com specs (JPG/PNG, até 1MB, 250x250px) + botão "Alterar foto"
- **Informações pessoais**: Layout 2 colunas (label esquerda, valor direita). Campos: Nome completo, Telefone, E-mail, Cargo + botão "Editar informações" (abre o ProfileEditDrawer existente)
- **Informações da empresa**: CNPJ, Contato + botão "Editar informações"

### Aba 2 — Preferências
- **Geral**: Resumo diário (switch), Idioma (select), Fuso horário (select)
- **Notificações**: Push, SMS, WhatsApp, E-mail (switches) — expande os 3 toggles atuais para 4

### Aba 3 — Segurança
- **Acesso**: Senha (botão "Alterar senha"), E-mail de acesso (botão "Alterar E-mail"), 2FA (botão "Habilitar")
- **Dispositivos conectados**: Tabela com Navegador, Dispositivo, Status (badge "Dispositivo atual") + ação excluir

## Arquivos modificados

| Arquivo | Alteração |
|---------|-----------|
| `src/pages/client/ClientProfile.tsx` | Reescrever como "Minha conta" com 3 abas. Absorve conteúdo de ClientSettings. Mantém toda lógica (password dialog, edit drawer, etc.) |
| `src/pages/internal/InternalProfile.tsx` | Mesma reescrita adaptada (badge "Interno", company KL, navegação /internal/) |
| `src/pages/client/ClientSettings.tsx` | Redireciona para /client/profile (ou removido da rota) |
| `src/pages/internal/InternalSettings.tsx` | Redireciona para /internal/profile |
| `src/App.tsx` | Manter ambas as rotas (settings redireciona para profile) |
| Sidebar menus (ClientLayout/InternalLayout) | Item "Configurações" aponta para /profile ou removido |

## Estilo visual (seguindo referências)

- Tabs com ícone + label, underline azul `#3b82f6` no ativo
- Seções com layout horizontal: título+descrição à esquerda, campos à direita, botão de ação no canto direito
- Separadores sutis `#f1f5f9` entre seções
- Cards brancos com borda `#e2e8f0`, border-radius 14px
- Sem Hero Card complexo no topo — apenas título "Minha conta" simples como as referências

## Detalhes

- Toda lógica existente preservada: `handleChangePassword`, `ProfileEditDrawer`, `ActivityHistoryDialog`, notificação switches
- Tema/Aparência movido para dentro da aba Preferências como seção
- Tour de ajuda movido para rodapé da aba Preferências

