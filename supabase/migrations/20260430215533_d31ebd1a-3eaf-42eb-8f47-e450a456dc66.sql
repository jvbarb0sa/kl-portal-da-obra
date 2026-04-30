
-- 1) Coluna opcional para checklist customizado por criativo (override do template padrão)
ALTER TABLE public.social_creatives
  ADD COLUMN IF NOT EXISTS custom_checklist jsonb;

-- 2) Tabela de hist�rico de vers�es (snapshot leve quando pedem ajustes)
CREATE TABLE IF NOT EXISTS public.social_creative_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creative_id uuid NOT NULL REFERENCES public.social_creatives(id) ON DELETE CASCADE,
  caption text NOT NULL DEFAULT '',
  cover_url text,
  approval_note text NOT NULL DEFAULT '',
  change_reason text NOT NULL DEFAULT 'adjustments_requested',
  requested_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_social_creative_versions_creative_id
  ON public.social_creative_versions (creative_id, created_at DESC);

ALTER TABLE public.social_creative_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Internal users can view social creative versions"
  ON public.social_creative_versions FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'internal'));

CREATE POLICY "Internal users can insert social creative versions"
  ON public.social_creative_versions FOR INSERT TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'internal')
    AND (requested_by IS NULL OR requested_by = auth.uid())
  );

-- Sem UPDATE/DELETE: hist�rico � imut�vel.

-- 3) Trigger: notifica os donos do Social Hub (Jo�o e Lucas) quando algo entra em waiting_approval
CREATE OR REPLACE FUNCTION public.trg_notify_social_creative_waiting_approval()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  _owner_emails text[] := ARRAY[
    'lucaslessa@klengeletrica.com.br',
    'joao@klengenharia.com.br'
  ];
  _user RECORD;
  _title text;
  _body text;
BEGIN
  -- Apenas quando o status MUDA para waiting_approval
  IF NEW.status = 'waiting_approval'
     AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM NEW.status) THEN

    _title := 'Aprova��o pendente: ' || COALESCE(NEW.title, 'Criativo Social Hub');
    _body := COALESCE(NEW.campaign, 'Social Hub') || ' � ' || COALESCE(NEW.format, 'Post');

    FOR _user IN
      SELECT au.id AS user_id
        FROM auth.users au
       WHERE lower(au.email) = ANY (_owner_emails)
    LOOP
      -- N�o notifica quem acabou de mudar o status (auto-trigger)
      IF _user.user_id IS DISTINCT FROM NEW.updated_by THEN
        INSERT INTO public.notifications (user_id, type, priority, title, body, deep_link, metadata)
        VALUES (
          _user.user_id,
          'approval_requested',
          'high',
          _title,
          _body,
          '/internal/social-hub',
          jsonb_build_object(
            'creative_id', NEW.id,
            'source', 'social_hub'
          )
        );
      END IF;
    END LOOP;
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS notify_social_creative_waiting_approval ON public.social_creatives;
CREATE TRIGGER notify_social_creative_waiting_approval
  AFTER INSERT OR UPDATE OF status ON public.social_creatives
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_notify_social_creative_waiting_approval();
