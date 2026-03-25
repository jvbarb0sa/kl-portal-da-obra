
## Corrigir o balão cortado na lista de conversas

### Causa raiz
O problema mais provável está em `ConversationItem.tsx`:
- o item usa `w-full`
- e ao mesmo tempo recebe `margin: '1px 8px'`

Isso faz o card ocupar `100% + 16px`, gerando overflow horizontal dentro da sidebar/ScrollArea. O resultado visual é exatamente esse “balão quebrado/cortado” na direita.

### Ajuste que vou aplicar
**1. `src/components/chat/ConversationItem.tsx`**
- Remover a combinação problemática de `w-full + margin horizontal`
- Trocar por uma largura real que caiba no container, por exemplo:
  - `className="flex ..."`
  - `style={{ width: 'calc(100% - 16px)', margin: '1px 8px' }}`
  - ou preferencialmente mover o espaçamento para `mx-2` e deixar o item sem extrapolar
- Garantir `box-sizing` implícito correto e manter `borderRadius`

**2. `src/components/chat/ConversationList.tsx`**
- Garantir que a coluna da lista não empurre conteúdo lateralmente
- Se necessário, adicionar contenção horizontal no wrapper da lista (`overflow-x-hidden`)
- Manter a estrutura atual de busca/filtros, só corrigindo o container dos cards

**3. `src/pages/internal/InternalChat.tsx`**
- Manter a sidebar consistente, sem mexer mais na largura se não for necessário
- Só revisar o container pai para garantir que a lista ocupa o espaço sem clipping

### Resultado esperado
- o card da conversa para de ultrapassar a largura da sidebar
- bordas arredondadas aparecem completas
- horário e preview deixam de ficar “espremidos/cortados”
- a lista continua alinhada no light e no dark mode

### Arquivos
- `src/components/chat/ConversationItem.tsx`
- `src/components/chat/ConversationList.tsx`
- `src/pages/internal/InternalChat.tsx` (apenas revisão mínima, se necessário)
