
-- Table to link auth users to their client company
CREATE TABLE public.client_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id text NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  UNIQUE (user_id, client_id)
);

ALTER TABLE public.client_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own client links"
  ON public.client_users FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Internal users can manage client links"
  ON public.client_users FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'internal'));

-- Helper: check if user is internal or linked to a client
CREATE OR REPLACE FUNCTION public.can_access_client(_user_id uuid, _client_id text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.has_role(_user_id, 'internal')
    OR EXISTS (
      SELECT 1 FROM public.client_users
      WHERE user_id = _user_id AND client_id = _client_id
    )
$$;

-- Helper: get all project IDs a user can access
CREATE OR REPLACE FUNCTION public.accessible_project_ids(_user_id uuid)
RETURNS SETOF text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id FROM public.projects p
  WHERE public.has_role(_user_id, 'internal')
     OR EXISTS (
       SELECT 1 FROM public.client_users cu
       WHERE cu.user_id = _user_id AND cu.client_id = p.client_id
     )
$$;

-- Now replace overly permissive policies on core tables

-- PROJECTS: only accessible projects
DROP POLICY IF EXISTS "Authenticated read on projects" ON public.projects;
CREATE POLICY "Users read accessible projects" ON public.projects
  FOR SELECT TO authenticated
  USING (public.can_access_client(auth.uid(), client_id));

DROP POLICY IF EXISTS "Authenticated insert on projects" ON public.projects;
CREATE POLICY "Internal users insert projects" ON public.projects
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'internal'));

DROP POLICY IF EXISTS "Authenticated update on projects" ON public.projects;
CREATE POLICY "Internal users update projects" ON public.projects
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'internal'));

-- STAGES: only for accessible projects
DROP POLICY IF EXISTS "Authenticated read on stages" ON public.stages;
CREATE POLICY "Users read accessible stages" ON public.stages
  FOR SELECT TO authenticated
  USING (project_id IN (SELECT public.accessible_project_ids(auth.uid())));

DROP POLICY IF EXISTS "Authenticated insert on stages" ON public.stages;
CREATE POLICY "Internal users insert stages" ON public.stages
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'internal'));

DROP POLICY IF EXISTS "Authenticated update on stages" ON public.stages;
CREATE POLICY "Internal users update stages" ON public.stages
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'internal'));

-- UPDATES: accessible projects only; clients only see visible ones
DROP POLICY IF EXISTS "Authenticated read on updates" ON public.updates;
CREATE POLICY "Users read accessible updates" ON public.updates
  FOR SELECT TO authenticated
  USING (
    project_id IN (SELECT public.accessible_project_ids(auth.uid()))
    AND (
      public.has_role(auth.uid(), 'internal')
      OR is_client_visible = true
    )
  );

DROP POLICY IF EXISTS "Authenticated insert on updates" ON public.updates;
CREATE POLICY "Internal users insert updates" ON public.updates
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'internal'));

DROP POLICY IF EXISTS "Authenticated update on updates" ON public.updates;
CREATE POLICY "Internal users update updates" ON public.updates
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'internal'));

-- COMMENTS: accessible via update's project
DROP POLICY IF EXISTS "Authenticated read on comments" ON public.comments;
CREATE POLICY "Users read accessible comments" ON public.comments
  FOR SELECT TO authenticated
  USING (
    update_id IN (
      SELECT u.id FROM public.updates u
      WHERE u.project_id IN (SELECT public.accessible_project_ids(auth.uid()))
        AND (public.has_role(auth.uid(), 'internal') OR u.is_client_visible = true)
    )
  );

DROP POLICY IF EXISTS "Authenticated insert on comments" ON public.comments;
CREATE POLICY "Authenticated users insert comments" ON public.comments
  FOR INSERT TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated update on comments" ON public.comments;
CREATE POLICY "Authors update own comments" ON public.comments
  FOR UPDATE TO authenticated
  USING (author_id = auth.uid()::text);

-- DOCUMENTS: accessible projects
DROP POLICY IF EXISTS "Authenticated read on documents" ON public.documents;
CREATE POLICY "Users read accessible documents" ON public.documents
  FOR SELECT TO authenticated
  USING (project_id IN (SELECT public.accessible_project_ids(auth.uid())));

DROP POLICY IF EXISTS "Authenticated insert on documents" ON public.documents;
CREATE POLICY "Authenticated users insert documents" ON public.documents
  FOR INSERT TO authenticated
  WITH CHECK (project_id IN (SELECT public.accessible_project_ids(auth.uid())));

-- CALLS: accessible projects
DROP POLICY IF EXISTS "Authenticated read on calls" ON public.calls;
CREATE POLICY "Users read accessible calls" ON public.calls
  FOR SELECT TO authenticated
  USING (project_id IN (SELECT public.accessible_project_ids(auth.uid())));

DROP POLICY IF EXISTS "Authenticated insert on calls" ON public.calls;
CREATE POLICY "Authenticated users insert calls" ON public.calls
  FOR INSERT TO authenticated
  WITH CHECK (project_id IN (SELECT public.accessible_project_ids(auth.uid())));

DROP POLICY IF EXISTS "Authenticated update on calls" ON public.calls;
CREATE POLICY "Internal users update calls" ON public.calls
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'internal'));

-- COSTS: internal only for write, accessible for read
DROP POLICY IF EXISTS "Authenticated read on costs" ON public.costs;
CREATE POLICY "Users read accessible costs" ON public.costs
  FOR SELECT TO authenticated
  USING (
    project_id IN (SELECT public.accessible_project_ids(auth.uid()))
    AND public.has_role(auth.uid(), 'internal')
  );

DROP POLICY IF EXISTS "Authenticated insert on costs" ON public.costs;
CREATE POLICY "Internal users insert costs" ON public.costs
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'internal'));

DROP POLICY IF EXISTS "Authenticated update on costs" ON public.costs;
CREATE POLICY "Internal users update costs" ON public.costs
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'internal'));

-- CLIENTS: internal sees all, client sees own
DROP POLICY IF EXISTS "Authenticated read on clients" ON public.clients;
CREATE POLICY "Users read accessible clients" ON public.clients
  FOR SELECT TO authenticated
  USING (public.can_access_client(auth.uid(), id));

DROP POLICY IF EXISTS "Authenticated insert on clients" ON public.clients;
CREATE POLICY "Internal users insert clients" ON public.clients
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'internal'));

-- CHECKLIST_ITEMS: via stage's project
DROP POLICY IF EXISTS "Authenticated read on checklist_items" ON public.checklist_items;
CREATE POLICY "Users read accessible checklist items" ON public.checklist_items
  FOR SELECT TO authenticated
  USING (
    stage_id IN (
      SELECT s.id FROM public.stages s
      WHERE s.project_id IN (SELECT public.accessible_project_ids(auth.uid()))
    )
  );

DROP POLICY IF EXISTS "Authenticated insert on checklist_items" ON public.checklist_items;
CREATE POLICY "Internal users insert checklist items" ON public.checklist_items
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'internal'));

DROP POLICY IF EXISTS "Authenticated update on checklist_items" ON public.checklist_items;
CREATE POLICY "Internal users update checklist items" ON public.checklist_items
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'internal'));

-- TEAM_MEMBERS: internal sees all, clients see team of their projects
DROP POLICY IF EXISTS "Authenticated read on team_members" ON public.team_members;
CREATE POLICY "Users read accessible team members" ON public.team_members
  FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'internal')
    OR id IN (
      SELECT s.leader_id FROM public.stages s
      WHERE s.project_id IN (SELECT public.accessible_project_ids(auth.uid()))
    )
  );

DROP POLICY IF EXISTS "Authenticated insert on team_members" ON public.team_members;
CREATE POLICY "Internal users insert team members" ON public.team_members
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'internal'));
