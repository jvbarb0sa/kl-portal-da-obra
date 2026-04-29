ALTER TABLE public.social_creatives
ADD COLUMN IF NOT EXISTS approval_status text NOT NULL DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS approved_by uuid,
ADD COLUMN IF NOT EXISTS approved_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS approval_note text NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS public.social_creative_comments (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creative_id uuid NOT NULL,
  author_id uuid NOT NULL,
  content text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.social_creative_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Internal users can view social creative comments"
ON public.social_creative_comments
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'internal'));

CREATE POLICY "Internal users can insert social creative comments"
ON public.social_creative_comments
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'internal') AND author_id = auth.uid());

CREATE POLICY "Internal users can update own social creative comments"
ON public.social_creative_comments
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'internal') AND author_id = auth.uid())
WITH CHECK (public.has_role(auth.uid(), 'internal') AND author_id = auth.uid());

CREATE POLICY "Internal users can delete social creative comments"
ON public.social_creative_comments
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'internal'));

CREATE INDEX IF NOT EXISTS idx_social_creative_comments_creative_id_created_at
ON public.social_creative_comments (creative_id, created_at DESC);

CREATE TRIGGER update_social_creative_comments_updated_at
BEFORE UPDATE ON public.social_creative_comments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();