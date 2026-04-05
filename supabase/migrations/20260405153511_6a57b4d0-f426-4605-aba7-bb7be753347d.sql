
-- 1) Make payment-proofs bucket private
UPDATE storage.buckets SET public = false WHERE id = 'payment-proofs';

-- 2) Make project-photos bucket private
UPDATE storage.buckets SET public = false WHERE id = 'project-photos';

-- 3) Explicit deny policies on user_roles for non-service roles
-- INSERT: only via trigger (handle_new_user), deny all direct inserts
CREATE POLICY "Deny direct role inserts" ON public.user_roles
  FOR INSERT TO authenticated
  WITH CHECK (false);

-- UPDATE: deny all
CREATE POLICY "Deny role updates" ON public.user_roles
  FOR UPDATE TO authenticated
  USING (false);

-- DELETE: deny all
CREATE POLICY "Deny role deletes" ON public.user_roles
  FOR DELETE TO authenticated
  USING (false);
