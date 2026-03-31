

## Remover gradientes laranja do portal do cliente

O portal do cliente usa headers laranja (`#e8472a → #c73a22`) em vários locais. O painel interno usa cards brancos com borda (`bg-card border border-border`). O objetivo é padronizar tudo.

### Arquivos a alterar

**1. `src/components/PageHero.tsx`**
- Remover o bloco `if (variant === 'orange')` inteiro
- Fazer todas as chamadas usarem o variant `default` (card branco com borda)
- Remover o export `HeroStatChip` (usado apenas no variant orange) ou convertê-lo para tema claro

**2. `src/components/client-dashboard/DashboardHero.tsx`**
- Converter de fundo coral gradient para card branco (`bg-card border border-border rounded-2xl`)
- Trocar cores de texto de branco para `text-foreground` / `text-muted-foreground`
- KPI widget: trocar glassmorphism branco para `bg-muted` com bordas normais
- CTA button: trocar de fundo branco/texto coral para `bg-primary text-white`
- Remover overlays de gradiente escuro

**3. `src/components/client-dashboard/DashboardQuickAccess.tsx`**
- Trocar os links de `background: linear-gradient(135deg, #e8472a...)` para cards brancos com borda e hover sutil
- Ícones e textos: trocar de branco para `text-foreground` / `text-muted-foreground`

**4. `src/pages/client/ClientDocuments.tsx`, `ClientProjects.tsx`, `ClientTimeline.tsx`, `ClientTeam.tsx`, `ClientCalls.tsx`**
- Remover `variant="orange"` de todas as chamadas `<PageHero>`
- Substituir `<HeroStatChip>` por stat chips compatíveis com fundo branco (ou removê-los)

**5. `src/components/PageHero.tsx` — `HeroStatChip`**
- Converter para tema claro: fundo `bg-muted`, texto `text-foreground`, borda `border`

### Resultado
Todos os headers do portal do cliente ficam com visual branco/card idêntico ao painel interno, sem nenhum gradiente laranja.

