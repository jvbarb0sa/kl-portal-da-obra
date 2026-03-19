-- Allow internal users to delete projects and dependent data
CREATE POLICY "Internal users delete projects"
ON public.projects FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'internal'::app_role));

CREATE POLICY "Internal users delete stages"
ON public.stages FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'internal'::app_role));

CREATE POLICY "Internal users delete costs"
ON public.costs FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'internal'::app_role));

CREATE POLICY "Internal users delete calls"
ON public.calls FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'internal'::app_role));

CREATE POLICY "Internal users delete documents"
ON public.documents FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'internal'::app_role));

CREATE POLICY "Internal users delete updates"
ON public.updates FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'internal'::app_role));

CREATE POLICY "Internal users delete comments"
ON public.comments FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'internal'::app_role));

CREATE POLICY "Internal users delete checklist items"
ON public.checklist_items FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'internal'::app_role));