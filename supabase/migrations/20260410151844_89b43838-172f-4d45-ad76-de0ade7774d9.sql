-- 1. Fix audit_logs: deny direct inserts (only triggers should insert via SECURITY DEFINER)
DROP POLICY IF EXISTS "Users can insert audit logs" ON public.audit_logs;

CREATE POLICY "Deny direct audit log inserts"
  ON public.audit_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (false);

-- 2. Add DELETE policy for chat-files bucket so uploaders can remove their own files
CREATE POLICY "Users can delete own chat files"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'chat-files'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );