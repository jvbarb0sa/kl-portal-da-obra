-- 1. Fix chat-files DELETE policy: restrict to authenticated role only
DROP POLICY IF EXISTS "Users can delete own chat files" ON storage.objects;

CREATE POLICY "Authenticated users can delete own chat files"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'chat-files'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- 2. Fix approvals UPDATE policy for clients: add WITH CHECK to restrict writable fields
DROP POLICY IF EXISTS "Clients can respond to approvals" ON public.approvals;

CREATE POLICY "Clients can respond to approvals"
  ON public.approvals
  FOR UPDATE
  TO authenticated
  USING (
    has_role(auth.uid(), 'client'::app_role)
    AND project_id IN (SELECT accessible_project_ids(auth.uid()))
    AND status = 'pending'::approval_status
  )
  WITH CHECK (
    has_role(auth.uid(), 'client'::app_role)
    AND status IN ('approved'::approval_status, 'rejected'::approval_status)
  );

-- 3. Add UPDATE policies for payment-proofs and project-photos buckets
CREATE POLICY "Internal users can update payment proofs"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role = 'internal'
    )
  );

CREATE POLICY "Internal users can update project photos"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'project-photos'
    AND EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role = 'internal'
    )
  );