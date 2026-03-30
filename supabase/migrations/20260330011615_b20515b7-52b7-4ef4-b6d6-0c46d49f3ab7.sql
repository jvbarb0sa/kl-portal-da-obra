CREATE TYPE public.installment_status AS ENUM ('pending', 'partial', 'paid', 'overdue');

CREATE TABLE public.installments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id text NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  description text NOT NULL,
  amount numeric NOT NULL DEFAULT 0,
  due_date date NOT NULL,
  status public.installment_status NOT NULL DEFAULT 'pending',
  "order" integer NOT NULL DEFAULT 0,
  blocks_production boolean NOT NULL DEFAULT false,
  blocks_delivery boolean NOT NULL DEFAULT false,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  installment_id uuid NOT NULL REFERENCES public.installments(id) ON DELETE CASCADE,
  project_id text NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  amount numeric NOT NULL DEFAULT 0,
  date date NOT NULL DEFAULT CURRENT_DATE,
  proof_url text,
  notes text,
  registered_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.installments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view installments" ON public.installments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Internal users can manage installments" ON public.installments FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'internal')) WITH CHECK (public.has_role(auth.uid(), 'internal'));

CREATE POLICY "Authenticated users can view payments" ON public.payments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Internal users can manage payments" ON public.payments FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'internal')) WITH CHECK (public.has_role(auth.uid(), 'internal'));

ALTER PUBLICATION supabase_realtime ADD TABLE public.installments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.payments;