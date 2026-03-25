

## Melhorar Contraste do Chat

### Problema
O timestamp e metadados nas bolhas (especialmente a laranja) têm opacidade muito baixa (`rgba(255,255,255,0.5)`), ficando quase ilegível. O banner de "Mensagem fixada" também tem contraste fraco.

### Mudanças — `MessageBubble.tsx`

**Timestamps e metadados nas bolhas (enviadas e recebidas):**
| Elemento | Antes | Depois |
|---|---|---|
| Timestamp | `rgba(255,255,255,0.5)` | `rgba(255,255,255,0.75)` |
| "editado" | `rgba(255,255,255,0.5)` | `rgba(255,255,255,0.7)` |
| Check não lido | `rgba(255,255,255,0.5)` | `rgba(255,255,255,0.7)` |
| Reply preview texto | `rgba(255,255,255,0.6)` | `rgba(255,255,255,0.75)` |
| File size | `rgba(255,255,255,0.55)` | `rgba(255,255,255,0.7)` |

**Banner de mensagem fixada:**
| Elemento | Antes | Depois |
|---|---|---|
| Background | `rgba(255,159,10,0.08)` | `rgba(255,159,10,0.12)` |
| Texto "Mensagem fixada" | `#ff9f0a` | `#e08a00` (mais escuro) |
| Ícone pin | `#ff9f0a` | `#e08a00` |
| Border-left | `#ff9f0a` | `#e08a00` |

**Sender name (recebidas em grupo):**
- De `#6e6e73` para `#4a4a4e` (mais legível contra fundo claro)

### Arquivo
- `src/components/chat/MessageBubble.tsx`

