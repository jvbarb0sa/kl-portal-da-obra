DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'social_creative_status') THEN
    CREATE TYPE public.social_creative_status AS ENUM ('briefing', 'production', 'waiting_approval', 'approved', 'ready', 'posted');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'social_creative_channel') THEN
    CREATE TYPE public.social_creative_channel AS ENUM ('instagram', 'linkedin', 'both');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'social_creative_priority') THEN
    CREATE TYPE public.social_creative_priority AS ENUM ('high', 'medium', 'low');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.social_creatives (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  campaign TEXT NOT NULL DEFAULT 'Campanha Social HUB',
  channel public.social_creative_channel NOT NULL DEFAULT 'instagram',
  format TEXT NOT NULL DEFAULT 'Post',
  owner TEXT NOT NULL DEFAULT 'João',
  status public.social_creative_status NOT NULL DEFAULT 'briefing',
  priority public.social_creative_priority NOT NULL DEFAULT 'medium',
  planned_date DATE NOT NULL DEFAULT CURRENT_DATE,
  posted_date DATE,
  caption TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  post_url TEXT,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.social_creatives ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Internal users can view social creatives" ON public.social_creatives;
DROP POLICY IF EXISTS "Internal users can insert social creatives" ON public.social_creatives;
DROP POLICY IF EXISTS "Internal users can update social creatives" ON public.social_creatives;
DROP POLICY IF EXISTS "Internal users can delete social creatives" ON public.social_creatives;

CREATE POLICY "Internal users can view social creatives"
ON public.social_creatives
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'internal'::public.app_role));

CREATE POLICY "Internal users can insert social creatives"
ON public.social_creatives
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'internal'::public.app_role));

CREATE POLICY "Internal users can update social creatives"
ON public.social_creatives
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'internal'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'internal'::public.app_role));

CREATE POLICY "Internal users can delete social creatives"
ON public.social_creatives
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'internal'::public.app_role));

CREATE INDEX IF NOT EXISTS idx_social_creatives_status ON public.social_creatives(status);
CREATE INDEX IF NOT EXISTS idx_social_creatives_planned_date ON public.social_creatives(planned_date);
CREATE INDEX IF NOT EXISTS idx_social_creatives_channel ON public.social_creatives(channel);

DROP TRIGGER IF EXISTS update_social_creatives_updated_at ON public.social_creatives;
CREATE TRIGGER update_social_creatives_updated_at
BEFORE UPDATE ON public.social_creatives
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS audit_social_creatives ON public.social_creatives;
CREATE TRIGGER audit_social_creatives
AFTER INSERT OR UPDATE OR DELETE ON public.social_creatives
FOR EACH ROW
EXECUTE FUNCTION public.fn_audit_log();