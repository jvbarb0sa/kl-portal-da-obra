
CREATE OR REPLACE FUNCTION public.trg_notify_event_attendee()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
AS $function$
DECLARE
  _event RECORD;
  _owner_name TEXT;
BEGIN
  SELECT ce.title, ce.starts_at, ce.user_id
    INTO _event
    FROM public.calendar_events ce
   WHERE ce.id = NEW.event_id;

  IF _event IS NULL THEN RETURN NEW; END IF;

  SELECT COALESCE(p.full_name, '') INTO _owner_name
    FROM public.profiles p WHERE p.id = _event.user_id;

  INSERT INTO public.notifications (user_id, type, priority, title, body, deep_link, metadata)
  VALUES (
    NEW.user_id,
    'system',
    'normal',
    'Novo convite: ' || _event.title,
    COALESCE(_owner_name, 'Alguém') || ' adicionou você a um evento',
    '/internal/agenda',
    jsonb_build_object('event_id', NEW.event_id)
  );

  UPDATE public.calendar_event_attendees
     SET notified_at = now()
   WHERE id = NEW.id;

  RETURN NEW;
END;
$function$;

CREATE TRIGGER trg_calendar_attendee_notify
  AFTER INSERT ON public.calendar_event_attendees
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_notify_event_attendee();
