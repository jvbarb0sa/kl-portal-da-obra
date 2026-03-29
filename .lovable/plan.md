
Objetivo: corrigir o dark mode de forma sistêmica, não só “maquiar” páginas isoladas.

Diagnóstico:
- O tema já está configurado corretamente em `src/App.tsx` e os tokens estão bem definidos em `src/index.css`.
- O problema real é visual: vários componentes ainda usam cores fixas de light mode (`#0d1829`, `#4a5568`, `#718096`, `#a0aec0`, `#f1f5f9`, `#f8fafc`, `#ffffff`), então no escuro o texto some e os blocos ficam lavados ou ilegíveis.
- Os piores pontos hoje estão em páginas reais do portal do cliente e interno, não no sistema de tema em si.

Plano de correção:

1. Corrigir os componentes mais quebrados e visíveis
- `src/pages/client/ClientTeam.tsx`
  - Trocar títulos, subtítulos, labels, divisórias e caixa de e-mail por tokens semânticos.
  - Ajustar avatar, badge de presença e divisor final para usar `bg-card`, `bg-muted`, `text-foreground`, `text-muted-foreground`, `border-border`.
  - Substituir borda branca do status online por cor baseada em `card`.
- `src/components/dashboard/InternalDashboardHero.tsx`
  - Remover todos os hex de texto/light e converter para `text-foreground` / `text-muted-foreground`.
  - Manter apenas o gradiente de marca no topo.
- `src/pages/internal/InternalTeam.tsx`
  - Mesma limpeza de tokens do ClientTeam para evitar cards ilegíveis no escuro.
- `src/components/profile/ActivityHistoryDialog.tsx`
  - Refatorar modal inteiro: fundo, borda, campo de busca, filtros, separadores de data, hover de linha e footer.
  - O modal hoje está praticamente preso ao light mode.

2. Fechar os vazamentos que ainda sobraram no dashboard do cliente
- `src/components/client-dashboard/DashboardProjectSpotlight.tsx`
  - Corrigir estados “paused/fallback”, badges e textos que ainda dependem de cinzas fixos.
  - Substituir estilos inline por classes semânticas ou `hsl(var(--...))` quando precisar manter lógica dinâmica.
- `src/components/client-dashboard/DashboardActivityFeed.tsx`
  - Remover fallback cinza hardcoded e padronizar hover/borda/ícones.
- `src/components/client-dashboard/DashboardQuickAccess.tsx`
  - Padronizar badge, chevrons e fundos auxiliares para o tema escuro.
- `src/pages/client/ClientDashboard.tsx`
  - Validar o conjunto após os componentes acima para garantir que a página “Início” fique totalmente coerente.

3. Corrigir pequenos pontos internos restantes
- `src/pages/internal/InternalChat.tsx`
  - Ajustar o botão com cor fixa no cabeçalho mobile.
- Revisar quaisquer outros elementos ativos nas páginas internas/clientes encontrados no sweep com hex de light mode.

4. Método de implementação
- Regra principal: substituir hardcodes por tokens do design system existente.
- Mapeamento:
  - textos principais → `text-foreground`
  - textos secundários → `text-muted-foreground`
  - superfícies → `bg-card`, `bg-muted`, `bg-background`
  - bordas → `border-border`
  - hover/apoio → `bg-accent`, `bg-muted/50`
- Onde houver estilo dinâmico inline, usar `hsl(var(--foreground))`, `hsl(var(--muted-foreground))`, `hsl(var(--border))`, etc.
- Cores funcionais de status (verde/âmbar/vermelho) podem permanecer, mas com fundos/contrastes ajustados para dark.

5. O que não vou mexer sem necessidade
- `ThemeProvider`, lógica de troca de tema e tokens-base em `src/index.css` já estão corretos.
- Gradientes de marca em `PageHero` e faixas KL podem continuar, desde que o conteúdo em cima deles mantenha contraste.

6. QA após implementação
- Conferir visualmente no dark mode:
  - `/client/dashboard`
  - `/client/team`
  - `/client/projects/:id`
  - `/internal/dashboard`
  - `/internal/team`
  - modal de histórico de atividades
- Validar especificamente:
  - contraste de títulos
  - legibilidade de textos secundários
  - superfícies/cartões
  - divisórias e bordas
  - badges/chips/status
  - estados hover/focus

Arquivos prioritários:
- `src/pages/client/ClientTeam.tsx`
- `src/components/dashboard/InternalDashboardHero.tsx`
- `src/pages/internal/InternalTeam.tsx`
- `src/components/profile/ActivityHistoryDialog.tsx`
- `src/components/client-dashboard/DashboardProjectSpotlight.tsx`
- `src/components/client-dashboard/DashboardActivityFeed.tsx`
- `src/components/client-dashboard/DashboardQuickAccess.tsx`
- `src/pages/internal/InternalChat.tsx`
