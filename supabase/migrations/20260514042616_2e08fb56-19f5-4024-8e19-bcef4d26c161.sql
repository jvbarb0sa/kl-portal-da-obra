
-- 1) Add social_hub_access column to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS social_hub_access boolean NOT NULL DEFAULT false;

-- Seed: grant to the two authorized emails
UPDATE public.profiles p
   SET social_hub_access = true
  FROM auth.users au
 WHERE au.id = p.id
   AND lower(au.email) IN ('lucaslessa@klengeletrica.com.br', 'joao@klengenharia.com.br');

-- 2) Helper function (SECURITY DEFINER, only callable to evaluate the flag)
CREATE OR REPLACE FUNCTION public.has_social_hub_access(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
     WHERE id = _user_id AND social_hub_access = true
  )
$$;

-- 3) Replace policies on social hub tables to require BOTH internal role AND flag
-- social_creatives
DROP POLICY IF EXISTS "Internal users can view social creatives" ON public.social_creatives;
DROP POLICY IF EXISTS "Internal users can insert social creatives" ON public.social_creatives;
DROP POLICY IF EXISTS "Internal users can update social creatives" ON public.social_creatives;
DROP POLICY IF EXISTS "Internal users can delete social creatives" ON public.social_creatives;

CREATE POLICY "Social hub users view creatives" ON public.social_creatives FOR SELECT TO authenticated
  USING (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()));
CREATE POLICY "Social hub users insert creatives" ON public.social_creatives FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()));
CREATE POLICY "Social hub users update creatives" ON public.social_creatives FOR UPDATE TO authenticated
  USING (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()))
  WITH CHECK (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()));
CREATE POLICY "Social hub users delete creatives" ON public.social_creatives FOR DELETE TO authenticated
  USING (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()));

-- social_creative_assets
DROP POLICY IF EXISTS "Internal users can view social creative assets" ON public.social_creative_assets;
DROP POLICY IF EXISTS "Internal users can insert social creative assets" ON public.social_creative_assets;
DROP POLICY IF EXISTS "Internal users can update social creative assets" ON public.social_creative_assets;
DROP POLICY IF EXISTS "Internal users can delete social creative assets" ON public.social_creative_assets;

CREATE POLICY "Social hub users view assets" ON public.social_creative_assets FOR SELECT TO authenticated
  USING (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()));
CREATE POLICY "Social hub users insert assets" ON public.social_creative_assets FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()) AND created_by = auth.uid());
CREATE POLICY "Social hub users update assets" ON public.social_creative_assets FOR UPDATE TO authenticated
  USING (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()))
  WITH CHECK (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()));
CREATE POLICY "Social hub users delete assets" ON public.social_creative_assets FOR DELETE TO authenticated
  USING (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()));

-- social_creative_comments
DROP POLICY IF EXISTS "Internal users can view social creative comments" ON public.social_creative_comments;
DROP POLICY IF EXISTS "Internal users can insert social creative comments" ON public.social_creative_comments;
DROP POLICY IF EXISTS "Internal users can update own social creative comments" ON public.social_creative_comments;
DROP POLICY IF EXISTS "Internal users can delete social creative comments" ON public.social_creative_comments;

CREATE POLICY "Social hub users view comments" ON public.social_creative_comments FOR SELECT TO authenticated
  USING (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()));
CREATE POLICY "Social hub users insert comments" ON public.social_creative_comments FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()) AND author_id = auth.uid());
CREATE POLICY "Social hub users update own comments" ON public.social_creative_comments FOR UPDATE TO authenticated
  USING (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()) AND author_id = auth.uid())
  WITH CHECK (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()) AND author_id = auth.uid());
CREATE POLICY "Social hub users delete comments" ON public.social_creative_comments FOR DELETE TO authenticated
  USING (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()));

-- social_creative_versions
DROP POLICY IF EXISTS "Internal users can view social creative versions" ON public.social_creative_versions;
DROP POLICY IF EXISTS "Internal users can insert social creative versions" ON public.social_creative_versions;

CREATE POLICY "Social hub users view versions" ON public.social_creative_versions FOR SELECT TO authenticated
  USING (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()));
CREATE POLICY "Social hub users insert versions" ON public.social_creative_versions FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(),'internal') AND has_social_hub_access(auth.uid()) AND (requested_by IS NULL OR requested_by = auth.uid()));

-- 4) Tighten ticket-attachments SELECT to also require the file is referenced
--    in a ticket of an accessible project (defense-in-depth against path guessing)
DROP POLICY IF EXISTS "Users read accessible ticket attachments" ON storage.objects;

CREATE POLICY "Users read accessible ticket attachments"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'ticket-attachments'
  AND (
    has_role(auth.uid(), 'internal')
    OR (
      (auth.uid())::text = (storage.foldername(name))[1]
      AND EXISTS (
        SELECT 1 FROM public.tickets t
         WHERE name = ANY (t.attachments)
           AND t.project_id IN (SELECT public.accessible_project_ids(auth.uid()))
      )
    )
  )
);

-- Restrict execute on the new helper to authenticated only
REVOKE EXECUTE ON FUNCTION public.has_social_hub_access(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_social_hub_access(uuid) TO authenticated;
