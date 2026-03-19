

## Plano: 10 melhorias para nivel extraordinario

Sao 10 entregas independentes, feitas em sequencia. Apos cada uma, listo o que foi concluido.

---

### 1. Bug fix: Avatar real na sidebar (ambos layouts)
Nos dois layouts (`InternalLayout.tsx`, `ClientLayout.tsx`), o avatar mostra apenas iniciais. Trocar o `<div>` de iniciais por um `<img>` quando `profile?.avatar_url` existir, com fallback para iniciais.

### 2. Bug fix: Bucket errado no InternalProfile
`InternalProfile.tsx` usa `company-assets` para upload de avatar (linha 106-109). Trocar para o bucket `avatars` e usar o path padrao `{userId}/avatar.{ext}`.

### 3. Empty states premium — Dashboard
Quando `projects.length === 0`, o dashboard mostra KPIs zerados e tabela vazia. Adicionar um empty state com icone SVG, texto motivacional e CTA "Criar primeiro projeto".

### 4. Empty states premium — Projetos, Equipe, Custos, Timeline
Mesmo tratamento para cada pagina:
- **InternalProjects**: quando `filtered.length === 0` e `projects.length === 0`
- **InternalTeam**: quando `teamMembers.length === 0`
- **InternalCosts**: quando `projectsWithCosts.length === 0`
- **InternalTimeline/ClientTimeline**: quando `projects.length === 0`
- **ClientProjects**: quando `clientProjects.length === 0`

Cada um com icone contextual, mensagem e CTA relevante.

### 5. Header funcional — Breadcrumbs dinamicos
Substituir o `<header>` vazio nos dois layouts por um header com:
- `SidebarTrigger` (mobile toggle)
- Breadcrumbs dinamicos baseados na rota atual (ex: "Projetos > Ed. Aurora Tower")
- Avatar pequeno do usuario no canto direito

### 6. Header funcional — Busca global
Adicionar campo de busca no header que filtra projetos e empresas pelo nome, com dropdown de resultados e navegacao direta.

### 7. Skeleton loaders
Criar um componente `PageSkeleton` reutilizavel e usar nos pontos de carregamento (quando `useSupabaseData` esta fetchando). Aplicar nas paginas principais: Dashboard, Projetos, Empresas.

### 8. Wizard premium para criacao de projeto
Transformar o `Dialog` simples de criacao de projeto em um wizard multi-step (3 etapas) igual ao de empresas:
1. **Identidade**: nome, descricao, endereco
2. **Configuracao**: cliente, datas, orcamento, status
3. **Confirmacao**: resumo visual com icones

Com progress bar, animacoes de transicao e validacao reativa.

### 9. Responsividade mobile
- **ClientLayout**: sidebar fixa nao funciona em mobile. Converter para usar `SidebarProvider` + `Sheet` (como o InternalLayout ja faz parcialmente)
- Ajustar grids de 2-3 colunas para `grid-cols-1` em breakpoints menores
- Header com hamburger menu visivel em mobile

### 10. Realtime com Supabase
Habilitar `supabase_realtime` nas tabelas `projects`, `clients`, `stages` e `costs`. Atualizar o `useSupabaseData` hook para subscrever a mudancas em tempo real, fazendo refresh automatico quando outro usuario faz alteracoes.

---

### Ordem de execucao
Bugs rapidos primeiro (1-2), depois visual polish (3-4), funcionalidades de header (5-6), UX (7-8), mobile (9), e realtime (10).

### Arquivos principais afetados
| # | Arquivos |
|---|---|
| 1 | `InternalLayout.tsx`, `ClientLayout.tsx` |
| 2 | `InternalProfile.tsx` |
| 3 | `InternalDashboard.tsx` |
| 4 | `InternalProjects.tsx`, `InternalTeam.tsx`, `InternalCosts.tsx`, `InternalTimeline.tsx`, `ClientProjects.tsx`, `ClientTimeline.tsx` |
| 5-6 | `InternalLayout.tsx`, `ClientLayout.tsx`, novo `Breadcrumbs.tsx`, novo `GlobalSearch.tsx` |
| 7 | Novo `PageSkeleton.tsx`, paginas que usam dados |
| 8 | Novo `CreateProjectWizard.tsx`, `InternalProjects.tsx` |
| 9 | `ClientLayout.tsx`, paginas com grids |
| 10 | Migration SQL, `useSupabaseData.ts` |

