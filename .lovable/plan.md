
Plano atualizado: o problema não está mais no `ClientDashboard.tsx` em si. O wrapper da página já está sem `maxWidth`. O que precisa agora é um hardening de layout para garantir full width de verdade no shell inteiro do portal.

1. Remover qualquer trava global de largura
- Auditar e neutralizar o estilo legado de `#root` em `src/App.css` (`max-width: 1280`, `margin: 0 auto`, `padding: 2rem`) para impedir qualquer contenção global residual.
- Garantir que a aplicação use root full-width, sem centralização herdada.

2. Blindar o shell do portal do cliente para ocupar 100%
- Ajustar o layout em `src/layouts/ClientLayout.tsx` para forçar a área de conteúdo a esticar horizontalmente (`w-full`, `min-w-0`, sem wrappers centrados).
- Manter sidebar, topbar e navegação intactas.

3. Blindar a tela Início especificamente
- Em `src/pages/client/ClientDashboard.tsx`, reforçar o container principal como full-width explícito, mantendo apenas padding lateral consistente.
- Não reintroduzir `maxWidth`, `mx-auto` ou centralização no conteúdo.

4. Validar pontos que podem “parecer” estreitos
- Conferir se algum bloco do dashboard está com largura visual limitada por composição interna e alinhar Hero, KPI strip, Spotlight e grid final para preencher toda a faixa útil disponível.
- Preservar design system e toda a lógica existente.

Arquivos-alvo
- `src/App.css`
- `src/layouts/ClientLayout.tsx`
- `src/pages/client/ClientDashboard.tsx`

Resultado esperado
- O portal do cliente deixa de ficar “encaixotado” e passa a usar 100% da largura disponível da área de conteúdo, com apenas o padding operacional nas laterais.
