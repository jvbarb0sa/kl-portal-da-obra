
## Fix UX do chat “sem scroll para achar o input”

### Diagnóstico
O problema não é mais a área interna de mensagens. O gargalo agora é estrutural no mobile:
- `src/pages/internal/InternalChat.tsx` usa `h-[calc(100dvh-8rem)]` em 3 pontos
- isso cria uma altura artificial dentro de um layout que já tem:
  - header sticky (`MobileHeader`)
  - bottom nav fixa (`MobileBottomNav`)
  - `main` controlado pelo `InternalLayout`

Resultado: sobra/colisão de alturas, nasce um scroll externo da página, e o usuário precisa “caçar” o campo de mensagem.

### O que vou ajustar

#### 1) Remover alturas mágicas do chat mobile
Em `InternalChat.tsx`:
- trocar os wrappers com `h-[calc(100dvh-8rem)]` por estrutura flex real
- usar `flex`, `flex-col`, `h-full`, `min-h-0` e `overflow-hidden`
- garantir que o chat ocupe exatamente a área disponível do `main`, sem inventar altura manual

#### 2) Fazer o scroll existir só onde deve existir
- página/chat container: `overflow-hidden`
- lista de conversas: scroll próprio
- área de mensagens: scroll próprio
- input: sempre fixado no rodapé da área visível do chat

Objetivo: a tela inteira não pode mais rolar para revelar o input.

#### 3) Fechar o ajuste no layout pai
Em `src/layouts/InternalLayout.tsx`:
- validar o `main` do chat para manter `flex-1 min-h-0 overflow-hidden`
- se necessário, aplicar `pb-[env(safe-area-inset-bottom)]` / compensação do bottom nav no mobile para o conteúdo não ficar atrás da navegação fixa

#### 4) Refinar o bloco do input no mobile
Em `src/components/chat/ChatInput.tsx`:
- reduzir risco de corte visual no rodapé
- adicionar espaçamento/safe-area consistente no container inferior
- garantir que o card do input nunca fique parcialmente fora da viewport

### Arquivos
- `src/pages/internal/InternalChat.tsx`
- `src/layouts/InternalLayout.tsx`
- `src/components/chat/ChatInput.tsx`

### Resultado esperado
- abrir conversa sem precisar scrollar a página
- input sempre visível
- só a lista de mensagens rola
- comportamento estável em mobile com header sticky + bottom nav fixa

### Nota técnica
O erro vem de misturar:
- layout flex com `main` já dimensionado
- mais um `calc(100dvh - 8rem)` dentro da página

Quando há header sticky e bottom nav fixa, esse tipo de altura “chutada” quase sempre quebra. A correção premium é deixar o pai controlar altura e usar `min-h-0`/`overflow-hidden` para o filho.
