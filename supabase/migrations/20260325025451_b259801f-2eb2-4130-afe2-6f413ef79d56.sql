
-- Table for project photos / gallery
create table public.project_photos (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  stage_id text references public.stages(id) on delete set null,
  url text not null,
  caption text,
  uploaded_by text,
  created_at timestamptz not null default now()
);

alter table public.project_photos enable row level security;

-- RLS: users can view photos of projects they have access to
create policy "Users can view photos of accessible projects"
  on public.project_photos for select to authenticated
  using (project_id in (select public.accessible_project_ids(auth.uid())));

-- RLS: internal users can insert photos
create policy "Internals can insert photos"
  on public.project_photos for insert to authenticated
  with check (public.has_role(auth.uid(), 'internal'));

-- RLS: internal users can delete photos
create policy "Internals can delete photos"
  on public.project_photos for delete to authenticated
  using (public.has_role(auth.uid(), 'internal'));

-- Storage bucket for project photos
insert into storage.buckets (id, name, public) values ('project-photos', 'project-photos', true);

-- Storage RLS: anyone authenticated can view
create policy "Authenticated users can view project photos"
  on storage.objects for select to authenticated
  using (bucket_id = 'project-photos');

-- Storage RLS: internal users can upload
create policy "Internal users can upload project photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'project-photos' and public.has_role(auth.uid(), 'internal'));

-- Storage RLS: internal users can delete
create policy "Internal users can delete project photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'project-photos' and public.has_role(auth.uid(), 'internal'));
