

## Plano: Dashboard Home do Cliente + Galeria Visual de Obra

### Visão geral

Duas funcionalidades novas no portal do cliente:

1. **Dashboard Home** — Página inicial personalizada com saudação, resumo de atividade recente, próximas datas e atalhos rápidos para cada obra
2. **Galeria Visual** — Seção de fotos por etapa dentro do detalhe do projeto, com lightbox e organização temporal

---

### 1. Dashboard Home do Cliente

**Nova página:** `src/pages/client/ClientDashboard.tsx`

Conteúdo:
- **Saudação contextual** — "Bom dia, Ricardo" / "Boa tarde" / "Boa noite" com base na hora local
- **Card "O que mudou"** — Lista das últimas 5 atualizações visíveis ao cliente (across all projects), com ícone por tipo (update, document, stage_change, checklist) e link para o projeto
- **Card "Próximos compromissos"** — Chamadas agendadas nos próximos 14 dias, com data formatada e nome do projeto
- **Card "Prazos importantes"** — Deadlines dos projetos ativos, com indicador visual de dias restantes (verde/amarelo/vermelho)
- **Grid de obras ativas** — Cards compactos de cada projeto com: nome, progresso %, etapa atual, insight operacional (reutiliza `getOperationalInsight`). Click navega para `/client/projects/:id`

**Rota:** Mudar `<Route index>` de `/client` para redirecionar para `/client/dashboard` em vez de `/client/projects`

**Nav:** Adicionar "Início" (Home icon) como primeiro item na sidebar e no MobileBottomNav

---

### 2. Galeria Visual de Obra

**Nova tabela no banco:** `project_photos`
```sql
create table public.project_photos (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  stage_id text references public.stages(id) on delete set null,
  url text not null,
  caption text,
  uploaded_by uuid references auth.users(id),
  created_at timestamptz default now()
);
alter table public.project_photos enable row level security;
-- RLS: acessível se o usuário tem acesso ao projeto
create policy "Users can view photos of accessible projects"
  on public.project_photos for select to authenticated
  using (project_id in (select public.accessible_project_ids(auth.uid())));
-- Internals can insert
create policy "Internals can insert photos"
  on public.project_photos for insert to authenticated
  with check (public.has_role(auth.uid(), 'internal'));
```

**Novo bucket storage:** `project-photos` (público)

**Novo componente:** `src/components/ProjectGallery.tsx`
- Grid de fotos organizadas por etapa (agrupamento visual com nome da etapa como header)
- Cada foto: thumbnail com caption, data, clique para lightbox
- **Lightbox**: Dialog fullscreen com navegação prev/next (setas), caption e nome da etapa
- Empty state quando não há fotos: "Nenhuma foto registrada ainda"

**Integração no ClientProjectDetail:** Adicionar nova tab "Galeria" (Camera icon) no TabsList existente, renderizando `<ProjectGallery projectId={id} />`

**Hook de dados:** `useProjectPhotos(projectId)` — query no Supabase para buscar fotos do projeto, ordenadas por `created_at desc`

---

### Arquivos

| Ação | Arquivo |
|------|---------|
| Criar | `src/pages/client/ClientDashboard.tsx` |
| Criar | `src/components/ProjectGallery.tsx` |
| Criar | `src/hooks/useProjectPhotos.ts` |
| Editar | `src/App.tsx` — nova rota `/client/dashboard`, redirect index |
| Editar | `src/layouts/ClientLayout.tsx` — add "Início" nav item |
| Editar | `src/components/MobileBottomNav.tsx` — add "Início" no client items |
| Editar | `src/pages/client/ClientProjectDetail.tsx` — add tab "Galeria" |
| Editar | `src/hooks/useSupabaseData.ts` — add `useProjectPhotosQuery` |
| Migration | Tabela `project_photos` + bucket `project-photos` + RLS |

### Detalhes técnicos
- Dashboard usa dados já carregados nos stores (projects, updates, calls, stages) — sem queries adicionais
- Galeria usa query dedicada ao Supabase + storage público para URLs das imagens
- Lightbox implementado com Dialog do shadcn (sem dependência nova)
- Fotos serão inseridas inicialmente pelo painel interno (futura feature); portal do cliente é somente visualização

