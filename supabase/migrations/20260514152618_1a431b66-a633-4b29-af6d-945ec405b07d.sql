CREATE TABLE public.silence_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id text NOT NULL,
  client_id text NOT NULL,
  days_silent integer NOT NULL,
  last_activity_at timestamptz,
  promised_return_at timestamptz NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_silence_alerts_project_sent
  ON public.silence_alerts(project_id, sent_at DESC);

ALTER TABLE public.silence_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Internal users read silence_alerts"
  ON public.silence_alerts
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'internal'::app_role));

CREATE POLICY "Deny direct silence_alerts inserts"
  ON public.silence_alerts
  FOR INSERT
  TO authenticated
  WITH CHECK (false);

CREATE POLICY "Deny silence_alerts updates"
  ON public.silence_alerts
  FOR UPDATE
  TO authenticated
  USING (false);

CREATE POLICY "Deny silence_alerts deletes"
  ON public.silence_alerts
  FOR DELETE
  TO authenticated
  USING (false);