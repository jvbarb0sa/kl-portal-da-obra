

# Integrações — Nova aba nas Configurações

## Contexto
A página de Configurações tem 4 abas hoje (Minha conta, Preferências, Segurança, Compliance). Não há conectores configurados no workspace ainda. A aba será visual/informativa inicialmente, com cards para cada integração e status de conexão.

## O que será criado

### 1. Nova aba "Integrações" no InternalProfile
- Adicionar `'integrations'` ao tipo do `activeTab`
- Nova tab com ícone `Plug` (lucide) e label "Integrações"
- Renderizar componente `IntegrationsTab` quando ativo

### 2. Criar `src/components/settings/IntegrationsTab.tsx`

**Hero:**
- Título "Integrações" + descrição "Conecte ferramentas externas para automatizar fluxos"
- Mesmo padrão visual das outras abas (surface com border-radius 16)

**Grid de cards de integração (2 colunas):**
Cada card mostra: logo/ícone, nome, descrição curta, status (Conectado/Disponível/Em breve), botão de ação.

Integrações previstas:
| Integração | Status | Descrição |
|---|---|---|
| Google Calendar | Disponível em breve | Sincronizar chamadas e prazos |
| WhatsApp Business | Disponível em breve | Notificações via WhatsApp |
| Slack | Disponível em breve | Alertas em canais do Slack |
| Zapier | Funcional | Webhook para automações externas |
| Google Drive | Disponível em breve | Sincronizar documentos |
| n8n | Disponível em breve | Automações avançadas |

**Zapier — funcional desde o início:**
- Campo de input para URL do webhook
- Botão "Testar webhook"
- Salva a URL no `localStorage` (ou futuramente no banco)
- Único card com ação real; os demais mostram badge "Em breve"

### 3. Detalhes visuais
- Cards com `bg-card border border-border rounded-[6px]`
- Badge "Em breve" em `bg-muted text-muted-foreground`
- Badge "Conectado" em `bg-green-500/10 text-green-600`
- Ícones das marcas usando lucide genéricos (Calendar, MessageSquare, Hash, Zap, FolderSync, Workflow)
- Botões desabilitados para integrações "Em breve"

## Resultado
```text
┌──────────────────────────────────────────────────────────────┐
│  Minha conta │ Preferências │ Segurança │ Compliance │ Integrações │
├──────────────────────────────────────────────────────────────┤
│  Integrações                                                 │
│  Conecte ferramentas externas para automatizar fluxos        │
│                                                              │
│  ┌─────────────────────┐  ┌─────────────────────┐           │
│  │ 📅 Google Calendar  │  │ 💬 WhatsApp Business│           │
│  │ Sincronizar prazos  │  │ Notificações via WA │           │
│  │ [Em breve]          │  │ [Em breve]          │           │
│  └─────────────────────┘  └─────────────────────┘           │
│  ┌─────────────────────┐  ┌─────────────────────┐           │
│  │ # Slack             │  │ ⚡ Zapier            │           │
│  │ Alertas em canais   │  │ Webhook automações   │           │
│  │ [Em breve]          │  │ [Configurar]         │           │
│  └─────────────────────┘  └─────────────────────┘           │
│  ...                                                         │
└──────────────────────────────────────────────────────────────┘
```

## Arquivos modificados
- `src/pages/internal/InternalProfile.tsx` — nova tab + import
- `src/components/settings/IntegrationsTab.tsx` — componente novo

