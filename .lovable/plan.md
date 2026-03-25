

## Redesign Premium do Dashboard do Cliente

### Visão
Transformar a tela "Início" do cliente de uma lista informativa simples para um **centro de comando experiencial** com hierarquia visual rica, hero block dominante e micro-interações premium.

### Mudanças em `src/pages/client/ClientDashboard.tsx`

**1. Hero Block — Saudação imersiva com contexto visual**
- Substituir a saudação simples por um hero block com fundo gradiente sutil (primary/5 → transparent)
- Nome do usuário em `text-2xl md:text-3xl font-bold tracking-tight`
- Subtítulo contextual mais elegante com ícone inline
- Indicador de presença da equipe integrado ao hero (pulsing dot + label)
- Data atual formatada como label secundária premium (`text-xs uppercase tracking-widest`)

**2. Status Strip — Métricas instantâneas**
- Grid de 3-4 mini-KPIs abaixo do hero: Obras Ativas, Progresso Médio, Próximo Prazo, Aprovações Pendentes
- Cada KPI com valor grande (`text-xl font-bold font-mono`), label pequena e cor semântica
- Estilo: cards com borda sutil, sem sombra pesada — visual de "painel de instrumentos"

**3. Ação Prioritária — Command Strip**
- Banner de aprovações pendentes redesenhado como command strip dominante (inspirado no SystemAlertPanel interno)
- Quando tudo está calmo: celebração visual mais rica com ícone animado e gradiente success sutil

**4. Obra em Destaque — Project Spotlight**
- Se há apenas 1 projeto ativo: card hero grande com progresso visual dominante, barra de 8px com gradiente, timeline miniatura, etapa atual e insight operacional
- Se há múltiplos: o projeto com prazo mais urgente ou menor progresso ganha destaque, demais aparecem em grid compacto abaixo

**5. Feed de Atividade — Timeline Visual**
- Substituir o card "O que mudou" por uma mini-timeline vertical com dots coloridos, timestamps e links
- Integrar atualizações + conclusões de etapas + próximas chamadas em um único feed cronológico
- Max 5 items, com link "Ver tudo" para timeline completa

**6. Quick Access Cards — Atalhos redesenhados**
- Substituir botões pill por cards de ação com ícone grande (h-10 w-10), label bold e descrição curta
- Grid de 2x2 no mobile, 4 colunas no desktop
- Hover com scale sutil e border-primary

**7. Celebração de Etapa Concluída**
- Card de conquista mais visual com gradiente success, ícone Trophy animado (pulse) e confetti sutil via CSS

**8. Animações**
- Staggered fade-in + translateY nos blocos principais (hero → KPIs → command strip → spotlight → feed)
- Transição suave nos progress bars

### Arquivos
- `src/pages/client/ClientDashboard.tsx` — rewrite completo do componente

### Resultado
Dashboard que transmite controle, sofisticação e transparência — o cliente sente que está no comando da obra.

