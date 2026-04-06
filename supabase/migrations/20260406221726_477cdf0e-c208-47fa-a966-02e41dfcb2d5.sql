-- Add portal_role to client_users
CREATE TYPE public.portal_role AS ENUM ('contato_principal', 'acompanhante', 'aprovador', 'observador');

ALTER TABLE public.client_users ADD COLUMN portal_role portal_role NOT NULL DEFAULT 'acompanhante';

-- Create a function to list users for internal management (uses service-level access)
CREATE OR REPLACE FUNCTION public.list_managed_users()
RETURNS TABLE (
  user_id uuid,
  email text,
  full_name text,
  title text,
  phone text,
  avatar_url text,
  account_type text,
  portal_role text,
  client_id text,
  company text,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  email_confirmed_at timestamptz,
  is_banned boolean,
  onboarding_completed boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;