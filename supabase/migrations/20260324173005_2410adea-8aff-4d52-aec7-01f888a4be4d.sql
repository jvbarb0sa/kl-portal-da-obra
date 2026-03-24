-- Allow internal users to update and delete team members
CREATE POLICY "Internal users update team members"
ON public.team_members FOR UPDATE TO authenticated
USING (has_role(auth.uid(), 'internal'::app_role));

CREATE POLICY "Internal users delete team members"
ON public.team_members FOR DELETE TO authenticated
USING (has_role(auth.uid(), 'internal'::app_role));