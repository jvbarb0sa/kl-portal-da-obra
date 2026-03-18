

## Plano: Criar página de Configurações (Interno + Cliente)

Atualmente, o link "Configurações" na sidebar interna aponta para `/internal/settings` mas a rota e página não existem. O portal do cliente não tem link de configurações na sidebar.

### Escopo da página de Configurações

A página será organizada em tabs com as seguintes seções:

1. **Geral** — Nome da empresa, logo, fuso horário, idioma
2. **Notificações** — Preferências de email/push (por tipo: atualizações, alertas, documentos, chamadas)
3. **Aparência** — Tema (claro/escuro/sistema)
4. **Integrações** — Placeholder para futuras integrações (WhatsApp, email, etc.)
5. **Plano & Faturamento** — Info do plano atual (somente interno)

Para o cliente, a página será mais simples: Geral, Notificações e Aparência (sem integrações nem faturamento).

### Arquivos a criar/editar

| Arquivo | Ação |
|---------|------|
| `src/pages/internal/InternalSettings.tsx` | Criar — página completa com tabs |
| `src/pages/client/ClientSettings.tsx` | Criar — versão simplificada |
| `src/App.tsx` | Editar — adicionar rotas `/internal/settings` e `/client/settings` |
| `src/layouts/ClientLayout.tsx` | Editar — adicionar link "Configurações" na sidebar (ícone Settings, antes do "Sair") |

### Detalhes técnicos

- Usar `Tabs`/`TabsList`/`TabsTrigger`/`TabsContent` do shadcn
- Cards com `Switch` para toggles de notificações
- `Select` para idioma/fuso horário
- `Input` para campos editáveis (nome empresa, etc.)
- `Button` para salvar alterações com toast de confirmação
- Layout consistente com as páginas de perfil existentes (`max-w-2xl mx-auto`)
- Estado local com `useState` (mock, sem backend)

