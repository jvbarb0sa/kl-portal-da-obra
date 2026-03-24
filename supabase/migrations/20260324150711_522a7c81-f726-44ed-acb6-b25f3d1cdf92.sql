-- 1. Add reply_to_id and is_pinned to messages
ALTER TABLE public.messages ADD COLUMN reply_to_id uuid REFERENCES public.messages(id) ON DELETE SET NULL;
ALTER TABLE public.messages ADD COLUMN is_pinned boolean NOT NULL DEFAULT false;

-- 2. Add 'audio' to message_type enum
ALTER TYPE public.message_type ADD VALUE IF NOT EXISTS 'audio';

-- 3. Create message_reactions table
CREATE TABLE public.message_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  emoji text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (message_id, user_id, emoji)
);

ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;

-- RLS: Members of the conversation can read reactions
CREATE POLICY "Members read reactions" ON public.message_reactions
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.messages m
      WHERE m.id = message_reactions.message_id
        AND (is_conversation_member(auth.uid(), m.conversation_id) OR has_role(auth.uid(), 'internal'::app_role))
    )
  );

-- RLS: Users insert own reactions
CREATE POLICY "Users insert own reactions" ON public.message_reactions
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- RLS: Users delete own reactions
CREATE POLICY "Users delete own reactions" ON public.message_reactions
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- 4. Enable realtime on message_reactions
ALTER PUBLICATION supabase_realtime ADD TABLE public.message_reactions;