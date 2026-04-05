
-- 1) chat-files: scope read to conversation members (path pattern: <conversation_id>/...)
DROP POLICY IF EXISTS "Chat members read files" ON storage.objects;
CREATE POLICY "Chat members read files" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'chat-files'
    AND is_conversation_member(auth.uid(), (storage.foldername(name))[1]::uuid)
  );

DROP POLICY IF EXISTS "Chat members upload files" ON storage.objects;
CREATE POLICY "Chat members upload files" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'chat-files'
    AND is_conversation_member(auth.uid(), (storage.foldername(name))[1]::uuid)
  );

-- 2) payment-proofs: scope read to accessible projects (path pattern: <project_id>/...)
DROP POLICY IF EXISTS "Authenticated users can view payment proofs" ON storage.objects;
CREATE POLICY "Users view accessible payment proofs" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND (storage.foldername(name))[1] IN (SELECT accessible_project_ids(auth.uid()))
  );

-- 3) project-photos: scope read to accessible projects (path pattern: <project_id>/...)
DROP POLICY IF EXISTS "Authenticated users can view project photos" ON storage.objects;
CREATE POLICY "Users view accessible project photos" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'project-photos'
    AND (storage.foldername(name))[1] IN (SELECT accessible_project_ids(auth.uid()))
  );

-- 4) company-assets: restrict upload/update to internal users only
DROP POLICY IF EXISTS "Authenticated users can upload company assets" ON storage.objects;
CREATE POLICY "Internal users upload company assets" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'company-assets'
    AND has_role(auth.uid(), 'internal'::app_role)
  );

DROP POLICY IF EXISTS "Authenticated users can update company assets" ON storage.objects;
CREATE POLICY "Internal users update company assets" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'company-assets'
    AND has_role(auth.uid(), 'internal'::app_role)
  );
