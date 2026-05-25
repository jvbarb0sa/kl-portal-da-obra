-- Explicit UPDATE policy for storage.objects on the ticket-attachments bucket.
-- Restricts file replacement to internal users only, matching the DELETE policy intent
-- and removing reliance on implicit default-deny behavior.
CREATE POLICY "Internals update ticket attachments"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'ticket-attachments'
  AND public.has_role(auth.uid(), 'internal'::public.app_role)
)
WITH CHECK (
  bucket_id = 'ticket-attachments'
  AND public.has_role(auth.uid(), 'internal'::public.app_role)
);