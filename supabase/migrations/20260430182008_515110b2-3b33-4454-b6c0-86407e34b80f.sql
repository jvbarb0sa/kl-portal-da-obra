
CREATE TABLE public.social_hub_access_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  attempted_email text NOT NULL DEFAULT '',
  user_agent text,
  path text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_social_hub_attempts_created_at
  ON public.social_hub_access_attempts (created_at DESC);

CREATE INDEX idx_social_hub_attempts_user_id
  ON public.social_hub_access_attempts (user_id);

ALTER TABLE public.social_hub_access_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Internal users can read social hub access attempts"
  ON public.social_hub_access_attempts
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'internal'::app_role));

CREATE POLICY "Authenticated users can log own access attempts"
  ON public.social_hub_access_attempts
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id IS NULL OR user_id = auth.uid());
