
-- Fix: comments insert should only allow for accessible updates
DROP POLICY IF EXISTS "Authenticated users insert comments" ON public.comments;
CREATE POLICY "Users insert comments on accessible updates" ON public.comments
  FOR INSERT TO authenticated
  WITH CHECK (
    update_id IN (
      SELECT u.id FROM public.updates u
      WHERE u.project_id IN (SELECT public.accessible_project_ids(auth.uid()))
        AND (public.has_role(auth.uid(), 'internal') OR u.is_client_visible = true)
    )
  );
