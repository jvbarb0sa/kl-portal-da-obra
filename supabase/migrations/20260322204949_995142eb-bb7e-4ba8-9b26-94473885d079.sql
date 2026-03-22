
-- Create chat-files storage bucket (private)
INSERT INTO storage.buckets (id, name, public)
VALUES ('chat-files', 'chat-files', false)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: members can upload files
CREATE POLICY "Chat members upload files" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'chat-files'
  );

-- Storage RLS: members can read files
CREATE POLICY "Chat members read files" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'chat-files'
  );
