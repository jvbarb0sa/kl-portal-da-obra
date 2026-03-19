
-- Drop all public INSERT/UPDATE policies and replace with authenticated-only

-- clients
DROP POLICY IF EXISTS "Allow public insert on clients" ON public.clients;
DROP POLICY IF EXISTS "Allow public read on clients" ON public.clients;
CREATE POLICY "Authenticated read on clients" ON public.clients FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert on clients" ON public.clients FOR INSERT TO authenticated WITH CHECK (true);

-- team_members
DROP POLICY IF EXISTS "Allow public insert on team_members" ON public.team_members;
DROP POLICY IF EXISTS "Allow public read on team_members" ON public.team_members;
CREATE POLICY "Authenticated read on team_members" ON public.team_members FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert on team_members" ON public.team_members FOR INSERT TO authenticated WITH CHECK (true);

-- projects
DROP POLICY IF EXISTS "Allow public insert on projects" ON public.projects;
DROP POLICY IF EXISTS "Allow public read on projects" ON public.projects;
DROP POLICY IF EXISTS "Allow public update on projects" ON public.projects;
CREATE POLICY "Authenticated read on projects" ON public.projects FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert on projects" ON public.projects FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated update on projects" ON public.projects FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- stages
DROP POLICY IF EXISTS "Allow public insert on stages" ON public.stages;
DROP POLICY IF EXISTS "Allow public read on stages" ON public.stages;
DROP POLICY IF EXISTS "Allow public update on stages" ON public.stages;
CREATE POLICY "Authenticated read on stages" ON public.stages FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert on stages" ON public.stages FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated update on stages" ON public.stages FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- checklist_items
DROP POLICY IF EXISTS "Allow public insert on checklist_items" ON public.checklist_items;
DROP POLICY IF EXISTS "Allow public read on checklist_items" ON public.checklist_items;
DROP POLICY IF EXISTS "Allow public update on checklist_items" ON public.checklist_items;
CREATE POLICY "Authenticated read on checklist_items" ON public.checklist_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert on checklist_items" ON public.checklist_items FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated update on checklist_items" ON public.checklist_items FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- updates
DROP POLICY IF EXISTS "Allow public insert on updates" ON public.updates;
DROP POLICY IF EXISTS "Allow public read on updates" ON public.updates;
DROP POLICY IF EXISTS "Allow public update on updates" ON public.updates;
CREATE POLICY "Authenticated read on updates" ON public.updates FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert on updates" ON public.updates FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated update on updates" ON public.updates FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- comments
DROP POLICY IF EXISTS "Allow public insert on comments" ON public.comments;
DROP POLICY IF EXISTS "Allow public read on comments" ON public.comments;
DROP POLICY IF EXISTS "Allow public update on comments" ON public.comments;
CREATE POLICY "Authenticated read on comments" ON public.comments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert on comments" ON public.comments FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated update on comments" ON public.comments FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- documents
DROP POLICY IF EXISTS "Allow public insert on documents" ON public.documents;
DROP POLICY IF EXISTS "Allow public read on documents" ON public.documents;
CREATE POLICY "Authenticated read on documents" ON public.documents FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert on documents" ON public.documents FOR INSERT TO authenticated WITH CHECK (true);

-- calls
DROP POLICY IF EXISTS "Allow public insert on calls" ON public.calls;
DROP POLICY IF EXISTS "Allow public read on calls" ON public.calls;
DROP POLICY IF EXISTS "Allow public update on calls" ON public.calls;
CREATE POLICY "Authenticated read on calls" ON public.calls FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert on calls" ON public.calls FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated update on calls" ON public.calls FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- costs
DROP POLICY IF EXISTS "Allow public insert on costs" ON public.costs;
DROP POLICY IF EXISTS "Allow public read on costs" ON public.costs;
DROP POLICY IF EXISTS "Allow public update on costs" ON public.costs;
CREATE POLICY "Authenticated read on costs" ON public.costs FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert on costs" ON public.costs FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated update on costs" ON public.costs FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
