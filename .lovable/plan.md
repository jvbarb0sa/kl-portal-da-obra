

## Padronizar Headers do Portal do Cliente

### Problema
As páginas do portal do cliente usam dois padrões diferentes de header:
- **Team** (novo): Card branco com `border-radius: 16px`, faixa gradiente navy→orange no topo, tipografia com hex tokens inline (`#0d1829`, `#718096`)
- **Calls, Documents, Projects, Timeline, Dashboard**: Usam a classe `surface-hero` genérica com `page-title`/`page-subtitle` sem faixa gradiente

### Solução
Adotar o padrão premium do Team (com gradient stripe) em todas as páginas. Criar um componente reutilizável `PageHero` para evitar duplicação.

### Arquivos

**1. Criar `src/components/PageHero.tsx`** — Componente compartilhado:
- Props: `title`, `subtitle`, `children` (slot direito para stats/botões)
- Card branco, `border-radius: 16`, `border: 1px solid #e2e8f0`
- Faixa gradiente `linear-gradient(90deg, #0f1f3d, #e8472a)` de 1.5px no topo
- Tipografia: título `fontSize: 20, fontWeight: 700, color: #0d1829`, subtítulo `fontSize: 13, color: #718096`

**2. Atualizar `src/pages/client/ClientProjects.tsx`**
- Substituir `surface-hero` + `page-title`/`page-subtitle` pelo `PageHero`
- Manter stats (Ativas, Progresso médio) no slot `children`

**3. Atualizar `src/pages/client/ClientDocuments.tsx`**
- Substituir hero por `PageHero`
- Manter contador de documentos e botão "Enviar" no slot `children`

**4. Atualizar `src/pages/client/ClientCalls.tsx`**
- Substituir hero por `PageHero`
- Manter contador de agendadas e botão "Solicitar" no slot `children`

**5. Atualizar `src/pages/client/ClientTimeline.tsx`**
- Adicionar `PageHero` antes do GanttChart (atualmente não tem hero próprio, o título vem do GanttChart internamente)

**6. Atualizar `src/pages/client/ClientTeam.tsx`**
- Substituir o hero inline pelo `PageHero` para consistência

**7. Atualizar `src/components/client-dashboard/DashboardHero.tsx`**
- Substituir `surface-hero` pelo mesmo padrão com gradient stripe e tipografia inline

O Dashboard mantém seu layout próprio (saudação personalizada), mas ganha a mesma faixa gradiente e card style.

