
-- Enums
CREATE TYPE public.project_status AS ENUM ('active', 'cooling', 'risk', 'lost', 'completed', 'paused');
CREATE TYPE public.stage_status AS ENUM ('pending', 'in_progress', 'completed', 'blocked');

-- Clients
CREATE TABLE public.clients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  cnpj TEXT,
  email TEXT NOT NULL,
  phone TEXT
);

-- Team Members
CREATE TABLE public.team_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  email TEXT NOT NULL,
  avatar TEXT
);

-- Projects
CREATE TABLE public.projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  client_id TEXT NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  status public.project_status NOT NULL DEFAULT 'active',
  current_stage_id TEXT,
  start_date DATE NOT NULL,
  deadline DATE NOT NULL,
  budget NUMERIC NOT NULL DEFAULT 0,
  spent NUMERIC NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  address TEXT
);

-- Stages
CREATE TABLE public.stages (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  "order" INTEGER NOT NULL,
  status public.stage_status NOT NULL DEFAULT 'pending',
  leader_id TEXT NOT NULL REFERENCES public.team_members(id),
  member_ids TEXT[] NOT NULL DEFAULT '{}',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  progress INTEGER NOT NULL DEFAULT 0
);

-- Checklist Items
CREATE TABLE public.checklist_items (
  id TEXT PRIMARY KEY,
  stage_id TEXT NOT NULL REFERENCES public.stages(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  "order" INTEGER NOT NULL DEFAULT 0
);

-- Allow public read access (no auth yet)
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklist_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on clients" ON public.clients FOR SELECT USING (true);
CREATE POLICY "Allow public read on team_members" ON public.team_members FOR SELECT USING (true);
CREATE POLICY "Allow public read on projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Allow public read on stages" ON public.stages FOR SELECT USING (true);
CREATE POLICY "Allow public read on checklist_items" ON public.checklist_items FOR SELECT USING (true);

-- Allow public insert/update for now (until auth is added)
CREATE POLICY "Allow public insert on clients" ON public.clients FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert on team_members" ON public.team_members FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert on projects" ON public.projects FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert on stages" ON public.stages FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert on checklist_items" ON public.checklist_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on checklist_items" ON public.checklist_items FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow public update on stages" ON public.stages FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow public update on projects" ON public.projects FOR UPDATE USING (true) WITH CHECK (true);
