-- Remove orphan auth user created during black-box test (no role attached)
DELETE FROM auth.users WHERE id = '78baaa09-a15c-4995-b051-8934a5e48ebc';

-- Harden trigger to fail safely if account_type missing (no orphan auth.users rows)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _account_type app_role;
BEGIN
  -- Reject signups without explicit account_type metadata
  IF NEW.raw_user_meta_data->>'account_type' IS NULL THEN
    RAISE EXCEPTION 'account_type metadata is required';
  END IF;

  _account_type := (NEW.raw_user_meta_data->>'account_type')::app_role;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, _account_type);

  RETURN NEW;
END;
$function$;