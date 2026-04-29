INSERT INTO storage.buckets (id, name, public)
VALUES ('social-hub-assets', 'social-hub-assets', false)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.social_creative_assets (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creative_id uuid NOT NULL,
  asset_type text NOT NULL DEFAULT 'reference',
  name text NOT NULL,
  file_path text,
  external_url text,
  description text NOT NULL DEFAULT '',
  created_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.social_creative_assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Internal users can view social creative assets"
ON public.social_creative_assets
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'internal'));

CREATE POLICY "Internal users can insert social creative assets"
ON public.social_creative_assets
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'internal') AND created_by = auth.uid());

CREATE POLICY "Internal users can update social creative assets"
ON public.social_creative_assets
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'internal'))
WITH CHECK (public.has_role(auth.uid(), 'internal'));

CREATE POLICY "Internal users can delete social creative assets"
ON public.social_creative_assets
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'internal'));

CREATE POLICY "Internal users can view social hub files"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'social-hub-assets' AND public.has_role(auth.uid(), 'internal'));

CREATE POLICY "Internal users can upload social hub files"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'social-hub-assets' AND public.has_role(auth.uid(), 'internal'));

CREATE POLICY "Internal users can update social hub files"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'social-hub-assets' AND public.has_role(auth.uid(), 'internal'))
WITH CHECK (bucket_id = 'social-hub-assets' AND public.has_role(auth.uid(), 'internal'));

CREATE POLICY "Internal users can delete social hub files"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'social-hub-assets' AND public.has_role(auth.uid(), 'internal'));

CREATE INDEX IF NOT EXISTS idx_social_creative_assets_creative_id_created_at
ON public.social_creative_assets (creative_id, created_at DESC);

CREATE TRIGGER update_social_creative_assets_updated_at
BEFORE UPDATE ON public.social_creative_assets
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();