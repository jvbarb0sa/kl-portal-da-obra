import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

export type Installment = Tables<'installments'>;
export type Payment = Tables<'payments'>;
export type AddInstallmentPayload = TablesInsert<'installments'>;
export type AddPaymentPayload = TablesInsert<'payments'>;
export type UpdateInstallmentPayload = { id: string; projectId: string } & TablesUpdate<'installments'>;

export function useInstallments(projectId: string) {
  return useQuery({
    queryKey: ['installments', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('installments')
        .select('*')
        .eq('project_id', projectId)
        .order('order', { ascending: true });
      if (error) throw error;
      return data || [];
    },
    enabled: !!projectId,
  });
}

export function usePayments(projectId: string) {
  return useQuery({
    queryKey: ['payments', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .eq('project_id', projectId)
        .order('date', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!projectId,
  });
}

export function useAddInstallment() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: AddInstallmentPayload) => {
      const { error } = await supabase.from('installments').insert(data);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['installments', vars.project_id] });
      toast({ title: 'Parcela adicionada' });
    },
    onError: () => toast({ title: 'Erro ao adicionar parcela', variant: 'destructive' }),
  });
}

export function useUpdateInstallment() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async ({ id, projectId: _projectId, ...data }: UpdateInstallmentPayload) => {
      const { error } = await supabase.from('installments').update(data).eq('id', id);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['installments', vars.projectId] });
      toast({ title: 'Parcela atualizada' });
    },
    onError: () => toast({ title: 'Erro ao atualizar parcela', variant: 'destructive' }),
  });
}

export function useDeleteInstallment() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string; projectId: string }) => {
      const { error } = await supabase.from('installments').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['installments', vars.projectId] });
      toast({ title: 'Parcela removida' });
    },
    onError: () => toast({ title: 'Erro ao remover parcela', variant: 'destructive' }),
  });
}

export function useAddPayment() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: AddPaymentPayload) => {
      const { error } = await supabase.from('payments').insert(data);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['payments', vars.project_id] });
      qc.invalidateQueries({ queryKey: ['installments', vars.project_id] });
      toast({ title: 'Pagamento registrado' });
    },
    onError: () => toast({ title: 'Erro ao registrar pagamento', variant: 'destructive' }),
  });
}
