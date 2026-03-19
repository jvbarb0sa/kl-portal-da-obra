
-- Enums for remaining tables
CREATE TYPE public.document_type AS ENUM ('contract', 'technical', 'report', 'photo', 'other');
CREATE TYPE public.call_status AS ENUM ('scheduled', 'completed', 'cancelled');
CREATE TYPE public.cost_status AS ENUM ('pending', 'approved', 'paid');
CREATE TYPE public.cost_category AS ENUM ('material', 'labor', 'equipment', 'subcontract', 'other');

-- Updates
CREATE TABLE public.updates (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  stage_id TEXT REFERENCES public.stages(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  author_id TEXT NOT NULL,
  is_client_visible BOOLEAN NOT NULL DEFAULT true
);

-- Comments
CREATE TABLE public.comments (
  id TEXT PRIMARY KEY,
  update_id TEXT NOT NULL REFERENCES public.updates(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  author_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Documents
CREATE TABLE public.documents (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type public.document_type NOT NULL DEFAULT 'other',
  url TEXT NOT NULL,
  size TEXT,
  uploaded_at DATE NOT NULL DEFAULT CURRENT_DATE,
  uploaded_by TEXT NOT NULL
);

-- Calls
CREATE TABLE public.calls (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  date TIMESTAMPTZ NOT NULL,
  duration INTEGER,
  notes TEXT,
  status public.call_status NOT NULL DEFAULT 'scheduled',
  attendees TEXT[] NOT NULL DEFAULT '{}'
);

-- Costs
CREATE TABLE public.costs (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  stage_id TEXT REFERENCES public.stages(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  amount NUMERIC NOT NULL DEFAULT 0,
  category public.cost_category NOT NULL DEFAULT 'other',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  status public.cost_status NOT NULL DEFAULT 'pending',
  vendor TEXT,
  invoice TEXT
);

-- RLS
ALTER TABLE public.updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.costs ENABLE ROW LEVEL SECURITY;

-- Public read
CREATE POLICY "Allow public read on updates" ON public.updates FOR SELECT USING (true);
CREATE POLICY "Allow public read on comments" ON public.comments FOR SELECT USING (true);
CREATE POLICY "Allow public read on documents" ON public.documents FOR SELECT USING (true);
CREATE POLICY "Allow public read on calls" ON public.calls FOR SELECT USING (true);
CREATE POLICY "Allow public read on costs" ON public.costs FOR SELECT USING (true);

-- Public write (temporary until auth)
CREATE POLICY "Allow public insert on updates" ON public.updates FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert on comments" ON public.comments FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert on documents" ON public.documents FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert on calls" ON public.calls FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert on costs" ON public.costs FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on updates" ON public.updates FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow public update on comments" ON public.comments FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow public update on costs" ON public.costs FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow public update on calls" ON public.calls FOR UPDATE USING (true) WITH CHECK (true);
