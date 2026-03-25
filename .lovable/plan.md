

## Melhorar contraste das bolhas de mensagem enviadas

### Problema
Nas bolhas enviadas (fundo `#1a2b5e`), os elementos secundários usam opacidades muito baixas de branco, tornando-os praticamente ilegíveis:
- Timestamp: `rgba(255,255,255,0.65)` — fraco
- Tamanho de arquivo: `rgba(255,255,255,0.5)` — quase invisível
- Fundo do card de arquivo: `rgba(255,255,255,0.1)` — sem separação
- Reply quote: texto a 0.5 e 0.7 de opacidade

### Solução

**Arquivo:** `src/components/chat/MessageBubble.tsx`

Ajustar todos os valores de opacidade nas bolhas `isMine`:

| Elemento | Antes | Depois |
|----------|-------|--------|
| Timestamp | `rgba(255,255,255,0.65)` | `rgba(255,255,255,0.85)` |
| Checkmarks | `rgba(255,255,255,0.55)` | `rgba(255,255,255,0.75)` |
| "editado" label | `rgba(255,255,255,0.45)` | `rgba(255,255,255,0.7)` |
| Card arquivo fundo | `rgba(255,255,255,0.1)` | `rgba(255,255,255,0.15)` |
| Card arquivo tamanho | `rgba(255,255,255,0.5)` | `rgba(255,255,255,0.75)` |
| Download icon | `rgba(255,255,255,0.6)` | `rgba(255,255,255,0.8)` |
| Reply sender name | `rgba(255,255,255,0.7)` | `rgba(255,255,255,0.85)` |
| Reply content | `rgba(255,255,255,0.5)` | `rgba(255,255,255,0.7)` |
| Reply background | `rgba(255,255,255,0.1)` | `rgba(255,255,255,0.15)` |
| Reply border | `rgba(255,255,255,0.4)` | `rgba(255,255,255,0.6)` |
| Edit border | `rgba(255,255,255,0.3)` | `rgba(255,255,255,0.5)` |
| Cancel button | `rgba(255,255,255,0.6)` | `rgba(255,255,255,0.8)` |

Nenhum outro arquivo alterado. Apenas ajuste de valores de opacidade para garantir legibilidade.

