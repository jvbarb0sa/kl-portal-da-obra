
-- Allow internal users to update clients
CREATE POLICY "Internal users update clients"
ON public.clients
FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'internal'::app_role));

-- Allow internal users to delete clients
CREATE POLICY "Internal users delete clients"
ON public.clients
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'internal'::app_role));
