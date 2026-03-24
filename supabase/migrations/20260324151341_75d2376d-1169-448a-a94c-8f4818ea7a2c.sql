-- Allow internal users to read all profiles (needed for chat user picker)
CREATE POLICY "Internal users can read all profiles" ON public.profiles
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'internal'::app_role));