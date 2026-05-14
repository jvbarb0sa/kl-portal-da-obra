
-- 1) Add internal-only guard inside list_managed_users (function still SECURITY DEFINER for auth.users access)
CREATE OR REPLACE FUNCTION public.list_managed_users()
 RETURNS TABLE(user_id uuid, email text, full_name text, title text, phone text, avatar_url text, account_type text, portal_role text, client_id text, company text, created_at timestamp with time zone, last_sign_in_at timestamp with time zone, email_confirmed_at timestamp with time zone, is_banned boolean, onboarding_completed boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.has_role(auth.uid(), 'internal'::app_role) THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT 
    p.id AS user_id,
    au.email::text,
    p.full_name,
    p.title,
    p.phone,
    p.avatar_url,
    COALESCE(ur.role::text, 'client') AS account_type,
    COALESCE(cu.portal_role::text, 'acompanhante') AS portal_role,
    cu.client_id,
    c.company,
    p.created_at,
    au.last_sign_in_at,
    au.email_confirmed_at,
    CASE WHEN au.banned_until IS NOT NULL AND au.banned_until > now() THEN true ELSE false END AS is_banned,
    p.onboarding_completed
  FROM public.profiles p
  INNER JOIN auth.users au ON au.id = p.id
  LEFT JOIN public.user_roles ur ON ur.user_id = p.id
  LEFT JOIN public.client_users cu ON cu.user_id = p.id
  LEFT JOIN public.clients c ON c.id = cu.client_id
  ORDER BY p.created_at DESC;
END;
$function$;

-- 2) Restrict storage listing on public buckets to authenticated users.
-- Direct CDN URL access continues to work because the buckets are marked public.
DROP POLICY IF EXISTS "Anyone can view avatars" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can read company assets" ON storage.objects;

CREATE POLICY "Authenticated can list avatars"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'avatars');

CREATE POLICY "Authenticated can list company assets"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'company-assets');
