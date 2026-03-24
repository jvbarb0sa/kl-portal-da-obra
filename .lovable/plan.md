

## Melhoria de Contraste do Chat

### Problema
Vários elementos do chat têm contraste insuficiente: timestamps quase invisíveis (`rgba(255,255,255,0.5)`, `#a0aec0`), bolhas recebidas (`#f0f2f5`) sobre fundo de mesma cor (`#f0f2f5`), preview de mensagens em cinza muito claro (`#9ca3af`).

### Mudanças

**1. Área de mensagens (`ChatArea.tsx` + `ChatLayout.tsx` mock)**
- Fundo da área: `#f0f2f5` → `#ffffff` (branco, como na referência)

**2. Bolhas de mensagem (`MessageBubble.tsx` + `MockMessageBubble` no ChatLayout)**
- Bolha recebida: `background: #f0f2f5` → `#ffffff` com `boxShadow: 0 1px 2px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.04)` (destaca do fundo)
- Timestamp enviada: `rgba(255,255,255,0.5)` → `rgba(255,255,255,0.65)` (mais legível)
- Timestamp recebida: `#a0aec0` → `#9ca3af` (mantém mas com fundo branco fica mais legível)
- Check não lido: `rgba(255,255,255,0.4)` → `rgba(255,255,255,0.55)`
- Sender name: manter `#1a2b5e` (bom contraste)

**3. Lista de conversas (já light — ajustes menores no ChatLayout mock)**
- Preview text unread: `#4b5563` OK
- Preview text read: `#9ca3af` → `#6b7280` (mais legível)
- Timestamp: `#9ca3af` → `#6b7280`

**4. Input (`ChatInput.tsx`)**
- Placeholder: `text-muted-foreground/50` → `text-muted-foreground/70` (mais visível)

**5. DateSeparator**
- Verificar contraste do label — se necessário subir para `#6b7280`

### Arquivos
- `src/components/chat/MessageBubble.tsx` — contraste de timestamps, bolha recebida
- `src/components/chat/ChatArea.tsx` — fundo branco
- `src/components/chat/ChatLayout.tsx` — mock bubble + mock area fundo branco + list preview colors
- `src/components/chat/ChatInput.tsx` — placeholder opacity
- `src/components/chat/DateSeparator.tsx` — verificar/ajustar cor do label

