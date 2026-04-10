
-- =====================================================
-- Enums
-- =====================================================
CREATE TYPE public.event_type AS ENUM (
  'meeting', 'site_visit', 'internal_task', 'focus_block',
  'time_off', 'training', 'other'
);

CREATE TYPE public.event_visibility AS ENUM ('private', 'team');

-- =====================================================
-- calendar_events
-- =====================================================
CREATE TABLE public.calendar_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  description text DEFAULT '',
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  all_day boolean NOT NULL DEFAULT false,
  event_type public.event_type NOT NULL DEFAULT 'meeting',
  location text,
  visibility public.event_visibility NOT NULL DEFAULT 'private',
  recurrence_rule text,
  recurrence_parent_id uuid REFERENCES public.calendar_events(id) ON DELETE CASCADE,
  is_exception boolean NOT NULL DEFAULT false,
  exception_date timestamptz,
  related_entity_type text,
  related_entity_id text,
  external_source text,
  external_id text,
  color_override text,
  is_deleted boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_calendar_events_user_range ON public.calendar_events (user_id, starts_at, ends_at);
CREATE INDEX idx_calendar_events_parent ON public.calendar_events (recurrence_parent_id) WHERE recurrence_parent_id IS NOT NULL;

-- Updated_at trigger
CREATE TRIGGER update_calendar_events_updated_at
  BEFORE UPDATE ON public.calendar_events
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;

-- RLS: users read own events + internals read all
CREATE POLICY "Users read own calendar events"
  ON public.calendar_events FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    OR has_role(auth.uid(), 'internal')
  );

CREATE POLICY "Users insert own calendar events"
  ON public.calendar_events FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own calendar events"
  ON public.calendar_events FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users delete own calendar events"
  ON public.calendar_events FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- =====================================================
-- calendar_event_attendees
-- =====================================================
CREATE TABLE public.calendar_event_attendees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.calendar_events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  notified_at timestamptz,
  UNIQUE (event_id, user_id)
);

ALTER TABLE public.calendar_event_attendees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Event owner and attendees can read attendees"
  ON public.calendar_event_attendees FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.calendar_events ce
      WHERE ce.id = event_id AND (ce.user_id = auth.uid() OR has_role(auth.uid(), 'internal'))
    )
  );

CREATE POLICY "Event owner can manage attendees"
  ON public.calendar_event_attendees FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.calendar_events ce
      WHERE ce.id = event_id AND ce.user_id = auth.uid()
    )
  );

CREATE POLICY "Event owner can update attendees"
  ON public.calendar_event_attendees FOR UPDATE TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.calendar_events ce
      WHERE ce.id = event_id AND ce.user_id = auth.uid()
    )
  );

CREATE POLICY "Event owner can delete attendees"
  ON public.calendar_event_attendees FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.calendar_events ce
      WHERE ce.id = event_id AND ce.user_id = auth.uid()
    )
  );

-- =====================================================
-- RPC: get_user_calendar
-- Returns manual events + projected events from other modules
-- =====================================================
CREATE OR REPLACE FUNCTION public.get_user_calendar(
  _user_id uuid,
  _range_start timestamptz,
  _range_end timestamptz
)
RETURNS TABLE (
  id text,
  user_id text,
  title text,
  description text,
  starts_at timestamptz,
  ends_at timestamptz,
  all_day boolean,
  event_type text,
  source text,
  location text,
  visibility text,
  recurrence_rule text,
  recurrence_parent_id text,
  is_exception boolean,
  exception_date timestamptz,
  related_entity_type text,
  related_entity_id text,
  external_source text,
  external_id text,
  color_override text,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Security: only allow reading own agenda or internal users reading any
  IF _user_id != auth.uid() AND NOT has_role(auth.uid(), 'internal') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN QUERY

  -- 1) Manual events (non-deleted, non-recurring single events in range)
  SELECT
    ce.id::text,
    ce.user_id::text,
    ce.title,
    ce.description,
    ce.starts_at,
    ce.ends_at,
    ce.all_day,
    ce.event_type::text,
    'manual'::text AS source,
    ce.location,
    ce.visibility::text,
    ce.recurrence_rule,
    ce.recurrence_parent_id::text,
    ce.is_exception,
    ce.exception_date,
    ce.related_entity_type,
    ce.related_entity_id,
    ce.external_source,
    ce.external_id,
    ce.color_override,
    ce.created_at,
    ce.updated_at
  FROM public.calendar_events ce
  WHERE ce.user_id = _user_id
    AND ce.is_deleted = false
    AND ce.starts_at < _range_end
    AND ce.ends_at > _range_start

  UNION ALL

  -- 2) Projected: stage deadlines
  SELECT
    ('stage-' || s.id)::text AS id,
    _user_id::text AS user_id,
    ('Prazo: ' || s.name)::text AS title,
    ''::text AS description,
    (s.end_date::date)::timestamptz AS starts_at,
    (s.end_date::date + interval '1 hour')::timestamptz AS ends_at,
    true AS all_day,
    'deadline'::text AS event_type,
    'projected'::text AS source,
    NULL::text AS location,
    'team'::text AS visibility,
    NULL::text AS recurrence_rule,
    NULL::text AS recurrence_parent_id,
    false AS is_exception,
    NULL::timestamptz AS exception_date,
    'stage'::text AS related_entity_type,
    s.id::text AS related_entity_id,
    NULL::text AS external_source,
    NULL::text AS external_id,
    NULL::text AS color_override,
    now() AS created_at,
    now() AS updated_at
  FROM public.stages s
  WHERE s.project_id IN (SELECT accessible_project_ids(_user_id))
    AND s.end_date::timestamptz < _range_end
    AND s.end_date::timestamptz >= _range_start
    AND s.status != 'completed'

  UNION ALL

  -- 3) Projected: installment due dates
  SELECT
    ('installment-' || i.id)::text AS id,
    _user_id::text AS user_id,
    ('Parcela: ' || i.description)::text AS title,
    ''::text AS description,
    (i.due_date::date)::timestamptz AS starts_at,
    (i.due_date::date + interval '1 hour')::timestamptz AS ends_at,
    true AS all_day,
    'deadline'::text AS event_type,
    'projected'::text AS source,
    NULL::text AS location,
    'team'::text AS visibility,
    NULL::text AS recurrence_rule,
    NULL::text AS recurrence_parent_id,
    false AS is_exception,
    NULL::timestamptz AS exception_date,
    'installment'::text AS related_entity_type,
    i.id::text AS related_entity_id,
    NULL::text AS external_source,
    NULL::text AS external_id,
    NULL::text AS color_override,
    now() AS created_at,
    now() AS updated_at
  FROM public.installments i
  WHERE i.project_id IN (SELECT accessible_project_ids(_user_id))
    AND i.due_date::timestamptz < _range_end
    AND i.due_date::timestamptz >= _range_start
    AND i.status != 'paid'

  UNION ALL

  -- 4) Projected: calls
  SELECT
    ('call-' || c.id)::text AS id,
    _user_id::text AS user_id,
    c.title,
    COALESCE(c.notes, '')::text AS description,
    c.date AS starts_at,
    (c.date + (COALESCE(c.duration, 60) || ' minutes')::interval) AS ends_at,
    false AS all_day,
    'call'::text AS event_type,
    'projected'::text AS source,
    NULL::text AS location,
    'team'::text AS visibility,
    NULL::text AS recurrence_rule,
    NULL::text AS recurrence_parent_id,
    false AS is_exception,
    NULL::timestamptz AS exception_date,
    'call'::text AS related_entity_type,
    c.id::text AS related_entity_id,
    NULL::text AS external_source,
    NULL::text AS external_id,
    NULL::text AS color_override,
    c.date AS created_at,
    c.date AS updated_at
  FROM public.calls c
  WHERE c.project_id IN (SELECT accessible_project_ids(_user_id))
    AND c.date < _range_end
    AND c.date >= _range_start
    AND c.status = 'scheduled'

  UNION ALL

  -- 5) Projected: pending approvals
  SELECT
    ('approval-' || a.id)::text AS id,
    _user_id::text AS user_id,
    ('Aprovação: ' || a.title)::text AS title,
    COALESCE(a.description, '')::text AS description,
    a.created_at AS starts_at,
    (a.created_at + interval '1 hour') AS ends_at,
    false AS all_day,
    'approval'::text AS event_type,
    'projected'::text AS source,
    NULL::text AS location,
    'team'::text AS visibility,
    NULL::text AS recurrence_rule,
    NULL::text AS recurrence_parent_id,
    false AS is_exception,
    NULL::timestamptz AS exception_date,
    'approval'::text AS related_entity_type,
    a.id::text AS related_entity_id,
    NULL::text AS external_source,
    NULL::text AS external_id,
    NULL::text AS color_override,
    a.created_at,
    a.created_at AS updated_at
  FROM public.approvals a
  WHERE a.project_id IN (SELECT accessible_project_ids(_user_id))
    AND a.created_at < _range_end
    AND a.created_at >= _range_start
    AND a.status = 'pending';
END;
$$;
