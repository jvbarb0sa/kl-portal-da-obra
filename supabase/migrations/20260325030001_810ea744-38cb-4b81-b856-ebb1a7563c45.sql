
-- Approval status enum
create type public.approval_status as enum ('pending', 'approved', 'rejected');

-- Approvals table
create table public.approvals (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  stage_id text references public.stages(id) on delete set null,
  title text not null,
  description text not null default '',
  photo_urls text[] not null default '{}',
  status public.approval_status not null default 'pending',
  requested_by text not null,
  responded_by text,
  response_note text,
  created_at timestamptz not null default now(),
  responded_at timestamptz
);

alter table public.approvals enable row level security;

-- RLS: users can view approvals of accessible projects
create policy "Users can view approvals of accessible projects"
  on public.approvals for select to authenticated
  using (project_id in (select public.accessible_project_ids(auth.uid())));

-- RLS: internal users can insert approvals
create policy "Internals can insert approvals"
  on public.approvals for insert to authenticated
  with check (public.has_role(auth.uid(), 'internal'));

-- RLS: internal users can update approvals
create policy "Internals can update approvals"
  on public.approvals for update to authenticated
  using (public.has_role(auth.uid(), 'internal'));

-- RLS: clients can update approvals (to approve/reject)
create policy "Clients can respond to approvals"
  on public.approvals for update to authenticated
  using (
    public.has_role(auth.uid(), 'client')
    and project_id in (select public.accessible_project_ids(auth.uid()))
    and status = 'pending'
  );

-- RLS: internal users can delete approvals
create policy "Internals can delete approvals"
  on public.approvals for delete to authenticated
  using (public.has_role(auth.uid(), 'internal'));
