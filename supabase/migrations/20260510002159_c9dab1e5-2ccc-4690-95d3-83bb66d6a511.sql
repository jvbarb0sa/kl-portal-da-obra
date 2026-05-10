
CREATE TYPE public.ticket_type AS ENUM ('duvida', 'solicitacao', 'documento', 'ajuste', 'acesso_local', 'outro');
CREATE TYPE public.ticket_urgency AS ENUM ('normal', 'alta');
CREATE TYPE public.ticket_status AS ENUM ('open', 'in_progress', 'resolved', 'closed');

CREATE TABLE public.tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id text NOT NULL,
  type public.ticket_type NOT NULL,
  urgency public.ticket_urgency NOT NULL DEFAULT 'normal',
  description text NOT NULL,
  attachments text[] NOT NULL DEFAULT '{}',
  status public.ticket_status NOT NULL DEFAULT 'open',
  requested_by uuid NOT NULL,
  internal_note text,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_tickets_project ON public.tickets(project_id);
CREATE INDEX idx_tickets_status ON public.tickets(status);
CREATE INDEX idx_tickets_requested_by ON public.tickets(requested_by);

ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users create tickets on accessible projects"
  ON public.tickets FOR INSERT TO authenticated
  WITH CHECK (
    project_id IN (SELECT public.accessible_project_ids(auth.uid()))
    AND requested_by = auth.uid()
  );

CREATE POLICY "Users read accessible tickets"
  ON public.tickets FOR SELECT TO authenticated
  USING (project_id IN (SELECT public.accessible_project_ids(auth.uid())));

CREATE POLICY "Internals update tickets"
  ON public.tickets FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'internal'::public.app_role));

CREATE POLICY "Internals delete tickets"
  ON public.tickets FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'internal'::public.app_role));

CREATE TRIGGER tickets_updated_at
  BEFORE UPDATE ON public.tickets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO storage.buckets (id, name, public)
  VALUES ('ticket-attachments', 'ticket-attachments', false)
  ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Users upload own ticket attachments"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'ticket-attachments'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users read accessible ticket attachments"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'ticket-attachments' AND (
      auth.uid()::text = (storage.foldername(name))[1]
      OR public.has_role(auth.uid(), 'internal'::public.app_role)
    )
  );

CREATE POLICY "Internals delete ticket attachments"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'ticket-attachments'
    AND public.has_role(auth.uid(), 'internal'::public.app_role)
  );
