
CREATE OR REPLACE FUNCTION public.trg_notify_mention()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
AS $function$
DECLARE
  _mentioned RECORD;
  _sender_name TEXT;
  _conv_name TEXT;
  _preview TEXT;
BEGIN
  -- Only process text messages with @ mentions
  IF NEW.type != 'text' OR position('@' in NEW.content) = 0 THEN
    RETURN NEW;
  END IF;

  -- Get sender name
  SELECT COALESCE(p.full_name, '') INTO _sender_name
    FROM public.profiles p WHERE p.id = NEW.sender_id;

  -- Get conversation name for context
  SELECT COALESCE(c.name, 'Conversa') INTO _conv_name
    FROM public.conversations c WHERE c.id = NEW.conversation_id;

  _preview := left(NEW.content, 120);

  -- Find all mentioned users by matching @full_name in content
  FOR _mentioned IN
    SELECT DISTINCT p.id AS user_id, p.full_name
      FROM public.profiles p
     WHERE p.full_name != ''
       AND NEW.content ILIKE '%@' || p.full_name || '%'
       AND p.id IS DISTINCT FROM NEW.sender_id
       -- Only notify conversation members
       AND EXISTS (
         SELECT 1 FROM public.conversation_members cm
          WHERE cm.conversation_id = NEW.conversation_id
            AND cm.user_id = p.id
       )
  LOOP
    INSERT INTO public.notifications (user_id, type, priority, title, body, deep_link, metadata)
    VALUES (
      _mentioned.user_id,
      'message_received',
      'high',
      _sender_name || ' mencionou você',
      _preview,
      '/internal/chat/' || NEW.conversation_id,
      jsonb_build_object(
        'conversation_id', NEW.conversation_id,
        'message_id', NEW.id,
        'mention', true
      )
    );
  END LOOP;

  RETURN NEW;
END;
$function$;

-- Attach trigger to messages table
CREATE TRIGGER trg_mention_notify
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_notify_mention();
