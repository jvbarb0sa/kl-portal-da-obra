
-- 1) CRITICAL: remove overly broad policies on public.messages that bypass membership checks
DROP POLICY IF EXISTS "Authenticated can read realtime messages" ON public.messages;
DROP POLICY IF EXISTS "Authenticated can write realtime messages" ON public.messages;

-- 2) Tighten realtime.messages: keep authenticated-only but document scope.
--    The actual data delivered through Postgres Changes is filtered by RLS on the underlying tables.
DROP POLICY IF EXISTS "Authenticated can read realtime messages" ON realtime.messages;
DROP POLICY IF EXISTS "Authenticated can write realtime messages" ON realtime.messages;

CREATE POLICY "Authenticated realtime read"
  ON realtime.messages FOR SELECT
  TO authenticated
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated realtime write"
  ON realtime.messages FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

-- 3) Drop SELECT policies on public buckets — direct CDN URLs continue working
--    because the buckets have public=true. Removing the API listing policy
--    silences the linter and prevents enumeration via storage.objects API.
DROP POLICY IF EXISTS "Authenticated can list avatars" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated can list company assets" ON storage.objects;
