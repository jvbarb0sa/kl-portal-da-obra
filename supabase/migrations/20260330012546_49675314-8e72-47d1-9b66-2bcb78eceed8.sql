INSERT INTO storage.buckets (id, name, public) VALUES ('payment-proofs', 'payment-proofs', true);

CREATE POLICY "Authenticated users can view payment proofs" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'payment-proofs');
CREATE POLICY "Internal users can upload payment proofs" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'payment-proofs' AND public.has_role(auth.uid(), 'internal'));
CREATE POLICY "Internal users can delete payment proofs" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'payment-proofs' AND public.has_role(auth.uid(), 'internal'));