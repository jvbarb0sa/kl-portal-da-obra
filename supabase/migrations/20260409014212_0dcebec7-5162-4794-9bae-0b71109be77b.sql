
-- 1. Notification priority enum
CREATE TYPE public.notification_priority AS ENUM ('low', 'normal', 'high', 'critical');

-- 2. Notification type enum
CREATE TYPE public.notification_type AS ENUM (
  'approval_requested', 'approval_responded',
  'cost_created', 'cost_status_changed',
  'stage_status_changed', 'project_status_changed',
  'message_received', 'deadline_approaching',
  'document_added', 'checklist_completed',
  'system'
);

-- 3. Notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  type public.notification_type NOT NULL,
  priority public.notification_priority NOT NULL DEFAULT 'normal',
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  deep_link TEXT,
  project_id TEXT,
  read BOOLEAN NOT NULL DEFAULT false,
  email_sent BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Index for fast user queries
CREATE INDEX idx_notifications_user_unread ON public.notifications (user_id, read, created_at DESC);
CREATE INDEX idx_notifications_created ON public.notifications (created_at DESC);

-- 4. Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users can only read their own notifications
CREATE POLICY "Users read own notifications"
  ON public.notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can mark their own notifications as read
CREATE POLICY "Users update own notifications"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Only server-side (triggers/functions) can insert — block direct client inserts
CREATE POLICY "Deny direct notification inserts"
  ON public.notifications FOR INSERT
  TO authenticated
  WITH CHECK (false);

-- Only internal users can delete (cleanup)
CREATE POLICY "Internal users delete notifications"
  ON public.notifications FOR DELETE
  TO authenticated
  USING (has_role(auth.uid(), 'internal'::app_role));

-- 5. Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- 6. Helper: notify all users with access to a project
CREATE OR REPLACE FUNCTION public.notify_project_users(
  _project_id TEXT,
  _type public.notification_type,
  _priority public.notification_priority,
  _title TEXT,
  _body TEXT,
  _deep_link TEXT DEFAULT NULL,
  _exclude_user_id UUID DEFAULT NULL,
  _role_filter public.app_role DEFAULT NULL,
  _metadata JSONB DEFAULT '{}'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _client_id TEXT;
  _user RECORD;
BEGIN
  SELECT client_id INTO _client_id FROM public.projects WHERE id = _project_id;
  IF _client_id IS NULL THEN RETURN; END IF;

  FOR _user IN
    -- Internal users
    SELECT ur.user_id FROM public.user_roles ur WHERE ur.role = 'internal'
      AND (_role_filter IS NULL OR _role_filter = 'internal')
    UNION
    -- Client users linked to this client
    SELECT cu.user_id FROM public.client_users cu WHERE cu.client_id = _client_id
      AND (_role_filter IS NULL OR _role_filter = 'client')
  LOOP
    IF _user.user_id IS DISTINCT FROM _exclude_user_id THEN
      INSERT INTO public.notifications (user_id, type, priority, title, body, deep_link, project_id, metadata)
      VALUES (_user.user_id, _type, _priority, _title, _body, _deep_link, _project_id, _metadata);
    END IF;
  END LOOP;
END;
$$;

-- 7. Trigger: New approval → notify clients
CREATE OR REPLACE FUNCTION public.trg_notify_approval_requested()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _project_name TEXT;
BEGIN
  SELECT name INTO _project_name FROM public.projects WHERE id = NEW.project_id;
  PERFORM public.notify_project_users(
    NEW.project_id,
    'approval_requested',
    'high',
    'Nova aprovação: ' || NEW.title,
    COALESCE(NEW.description, '') || ' — em ' || COALESCE(_project_name, ''),
    '/client/projects/' || NEW.project_id || '?tab=approvals',
    NULL,
    'client',
    jsonb_build_object('approval_id', NEW.id)
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_approval_requested
  AFTER INSERT ON public.approvals
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_notify_approval_requested();

-- 8. Trigger: Approval responded → notify internals
CREATE OR REPLACE FUNCTION public.trg_notify_approval_responded()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _project_name TEXT;
  _status_label TEXT;
BEGIN
  IF OLD.status = 'pending' AND NEW.status != 'pending' THEN
    SELECT name INTO _project_name FROM public.projects WHERE id = NEW.project_id;
    _status_label := CASE WHEN NEW.status = 'approved' THEN 'aprovada ✓' ELSE 'rejeitada ✗' END;
    PERFORM public.notify_project_users(
      NEW.project_id,
      'approval_responded',
      'high',
      'Aprovação ' || _status_label || ': ' || NEW.title,
      COALESCE(NEW.response_note, '') || ' — em ' || COALESCE(_project_name, ''),
      '/internal/projects/' || NEW.project_id || '?tab=approvals',
      NULL,
      'internal',
      jsonb_build_object('approval_id', NEW.id, 'status', NEW.status)
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_approval_responded
  AFTER UPDATE ON public.approvals
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_notify_approval_responded();

-- 9. Trigger: New cost → notify internals
CREATE OR REPLACE FUNCTION public.trg_notify_cost_created()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _project_name TEXT;
BEGIN
  SELECT name INTO _project_name FROM public.projects WHERE id = NEW.project_id;
  PERFORM public.notify_project_users(
    NEW.project_id,
    'cost_created',
    'normal',
    'Novo custo: ' || NEW.description,
    'R$ ' || to_char(NEW.amount, 'FM999G999D00') || ' — em ' || COALESCE(_project_name, ''),
    '/internal/costs',
    NULL,
    'internal',
    jsonb_build_object('cost_id', NEW.id, 'amount', NEW.amount)
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_cost_created
  AFTER INSERT ON public.costs
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_notify_cost_created();

-- 10. Trigger: Stage status changed → notify project users
CREATE OR REPLACE FUNCTION public.trg_notify_stage_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _project_name TEXT;
  _status_label TEXT;
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    SELECT name INTO _project_name FROM public.projects WHERE id = NEW.project_id;
    _status_label := CASE NEW.status
      WHEN 'pending' THEN 'Pendente'
      WHEN 'in_progress' THEN 'Em andamento'
      WHEN 'completed' THEN 'Concluída'
      WHEN 'blocked' THEN 'Bloqueada'
      ELSE NEW.status::text
    END;
    PERFORM public.notify_project_users(
      NEW.project_id,
      'stage_status_changed',
      CASE WHEN NEW.status = 'blocked' THEN 'high'::notification_priority ELSE 'normal'::notification_priority END,
      'Etapa "' || NEW.name || '": ' || _status_label,
      COALESCE(_project_name, ''),
      '/internal/projects/' || NEW.project_id,
      NULL,
      NULL,
      jsonb_build_object('stage_id', NEW.id, 'old_status', OLD.status, 'new_status', NEW.status)
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_stage_status
  AFTER UPDATE ON public.stages
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_notify_stage_status();

-- 11. Trigger: Project status changed → notify all
CREATE OR REPLACE FUNCTION public.trg_notify_project_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _status_label TEXT;
  _prio public.notification_priority;
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    _status_label := CASE NEW.status
      WHEN 'active' THEN 'Ativo'
      WHEN 'cooling' THEN 'Esfriando'
      WHEN 'risk' THEN 'Em Risco'
      WHEN 'lost' THEN 'Perdido'
      WHEN 'completed' THEN 'Concluído'
      WHEN 'paused' THEN 'Pausado'
      ELSE NEW.status::text
    END;
    _prio := CASE WHEN NEW.status IN ('risk', 'lost') THEN 'critical'::notification_priority ELSE 'normal'::notification_priority END;
    PERFORM public.notify_project_users(
      NEW.id,
      'project_status_changed',
      _prio,
      'Projeto "' || NEW.name || '": ' || _status_label,
      'Status do projeto alterado',
      '/internal/projects/' || NEW.id,
      NULL,
      NULL,
      jsonb_build_object('old_status', OLD.status, 'new_status', NEW.status)
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_project_status
  AFTER UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_notify_project_status();

-- 12. Trigger: New message → notify conversation members (except sender)
CREATE OR REPLACE FUNCTION public.trg_notify_new_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _member RECORD;
  _preview TEXT;
BEGIN
  _preview := left(NEW.content, 80);
  FOR _member IN
    SELECT cm.user_id FROM public.conversation_members cm
    WHERE cm.conversation_id = NEW.conversation_id
      AND cm.user_id IS DISTINCT FROM NEW.sender_id
  LOOP
    INSERT INTO public.notifications (user_id, type, priority, title, body, deep_link, metadata)
    VALUES (
      _member.user_id,
      'message_received',
      'normal',
      'Nova mensagem',
      _preview,
      '/internal/chat',
      jsonb_build_object('conversation_id', NEW.conversation_id, 'message_id', NEW.id)
    );
  END LOOP;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_new_message
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_notify_new_message();
