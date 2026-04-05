
-- 1) Fix installments: drop permissive SELECT for all, add scoped policy
DROP POLICY IF EXISTS "Authenticated users can view installments" ON public.installments;
CREATE POLICY "Users read accessible installments" ON public.installments
  FOR SELECT TO authenticated
  USING (project_id IN (SELECT accessible_project_ids(auth.uid())));

-- 2) Fix payments: drop permissive SELECT for all, add scoped policy
DROP POLICY IF EXISTS "Authenticated users can view payments" ON public.payments;
CREATE POLICY "Users read accessible payments" ON public.payments
  FOR SELECT TO authenticated
  USING (project_id IN (SELECT accessible_project_ids(auth.uid())));
