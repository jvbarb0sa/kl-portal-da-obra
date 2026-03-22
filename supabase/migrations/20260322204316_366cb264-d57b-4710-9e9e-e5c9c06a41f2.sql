
-- Conversation type enum
CREATE TYPE public.conversation_type AS ENUM ('channel', 'group', 'direct');

-- Message type enum  
CREATE TYPE public.message_type AS ENUM ('text', 'image', 'pdf', 'file', 'system');

-- Conversation member role enum
CREATE TYPE public.conversation_member_role AS ENUM ('admin', 'member');

-- Conversations table
CREATE TABLE public.conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type public.conversation_type NOT NULL,
  name text,
  icon text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  is_pinned boolean NOT NULL DEFAULT false
);

ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

-- Conversation members table
CREATE TABLE public.conversation_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.conversation_member_role NOT NULL DEFAULT 'member',
  joined_at timestamptz NOT NULL DEFAULT now(),
  muted_until timestamptz,
  last_read_at timestamptz DEFAULT now(),
  UNIQUE(conversation_id, user_id)
);

ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;

-- Messages table
CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  type public.message_type NOT NULL DEFAULT 'text',
  content text NOT NULL DEFAULT '',
  file_url text,
  file_name text,
  file_size text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Message reads table
CREATE TABLE public.message_reads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  read_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(message_id, user_id)
);

ALTER TABLE public.message_reads ENABLE ROW LEVEL SECURITY;

-- Helper function: check if user is member of conversation
CREATE OR REPLACE FUNCTION public.is_conversation_member(_user_id uuid, _conversation_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.conversation_members
    WHERE user_id = _user_id AND conversation_id = _conversation_id
  )
$$;

-- RLS: conversations - members can read their conversations, internal admins can read all
CREATE POLICY "Members read own conversations" ON public.conversations
  FOR SELECT TO authenticated
  USING (
    public.is_conversation_member(auth.uid(), id)
    OR public.has_role(auth.uid(), 'internal')
  );

CREATE POLICY "Authenticated users create conversations" ON public.conversations
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Internal users update conversations" ON public.conversations
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'internal'));

CREATE POLICY "Internal users delete conversations" ON public.conversations
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'internal'));

-- RLS: conversation_members
CREATE POLICY "Members read conversation members" ON public.conversation_members
  FOR SELECT TO authenticated
  USING (
    public.is_conversation_member(auth.uid(), conversation_id)
    OR public.has_role(auth.uid(), 'internal')
  );

CREATE POLICY "Admins insert conversation members" ON public.conversation_members
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'internal')
    OR (
      EXISTS (
        SELECT 1 FROM public.conversation_members cm
        WHERE cm.conversation_id = conversation_id
          AND cm.user_id = auth.uid()
          AND cm.role = 'admin'
      )
    )
  );

CREATE POLICY "Members update own membership" ON public.conversation_members
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins delete conversation members" ON public.conversation_members
  FOR DELETE TO authenticated
  USING (
    public.has_role(auth.uid(), 'internal')
    OR (
      EXISTS (
        SELECT 1 FROM public.conversation_members cm
        WHERE cm.conversation_id = conversation_id
          AND cm.user_id = auth.uid()
          AND cm.role = 'admin'
      )
    )
  );

-- RLS: messages
CREATE POLICY "Members read messages" ON public.messages
  FOR SELECT TO authenticated
  USING (
    public.is_conversation_member(auth.uid(), conversation_id)
    OR public.has_role(auth.uid(), 'internal')
  );

CREATE POLICY "Members send messages" ON public.messages
  FOR INSERT TO authenticated
  WITH CHECK (
    public.is_conversation_member(auth.uid(), conversation_id)
    AND auth.uid() = sender_id
  );

CREATE POLICY "Authors update own messages" ON public.messages
  FOR UPDATE TO authenticated
  USING (sender_id = auth.uid());

CREATE POLICY "Internal or authors delete messages" ON public.messages
  FOR DELETE TO authenticated
  USING (
    sender_id = auth.uid()
    OR public.has_role(auth.uid(), 'internal')
  );

-- RLS: message_reads
CREATE POLICY "Members read message reads" ON public.message_reads
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.messages m
      WHERE m.id = message_id
        AND (public.is_conversation_member(auth.uid(), m.conversation_id) OR public.has_role(auth.uid(), 'internal'))
    )
  );

CREATE POLICY "Users insert own reads" ON public.message_reads
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Enable realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversation_members;
