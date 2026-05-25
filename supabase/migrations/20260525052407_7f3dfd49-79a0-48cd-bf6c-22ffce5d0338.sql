DROP POLICY IF EXISTS "Users insert comments on accessible updates" ON public.comments;

CREATE POLICY "Users insert comments on accessible updates"
ON public.comments
FOR INSERT
TO authenticated
WITH CHECK (
  author_id = (auth.uid())::text
  AND update_id IN (
    SELECT u.id FROM public.updates u
    WHERE u.project_id IN (SELECT public.accessible_project_ids(auth.uid()))
      AND (public.has_role(auth.uid(), 'internal'::app_role) OR u.is_client_visible = true)
  )
);