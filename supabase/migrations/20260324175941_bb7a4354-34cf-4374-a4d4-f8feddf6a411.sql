
-- Fix buggy INSERT policy on conversation_members (self-referential cm.conversation_id = cm.conversation_id)
DROP POLICY IF EXISTS "Admins insert conversation members" ON public.conversation_members;
CREATE POLICY "Admins insert conversation members"
ON public.conversation_members
FOR INSERT
TO authenticated
WITH CHECK (
  has_role(auth.uid(), 'internal'::app_role)
  OR EXISTS (
    SELECT 1 FROM public.conversation_members cm
    WHERE cm.conversation_id = conversation_members.conversation_id
      AND cm.user_id = auth.uid()
      AND cm.role = 'admin'::conversation_member_role
  )
);

-- Fix buggy DELETE policy on conversation_members (same self-referential bug)
DROP POLICY IF EXISTS "Admins delete conversation members" ON public.conversation_members;
CREATE POLICY "Admins delete conversation members"
ON public.conversation_members
FOR DELETE
TO authenticated
USING (
  has_role(auth.uid(), 'internal'::app_role)
  OR EXISTS (
    SELECT 1 FROM public.conversation_members cm
    WHERE cm.conversation_id = conversation_members.conversation_id
      AND cm.user_id = auth.uid()
      AND cm.role = 'admin'::conversation_member_role
  )
);
