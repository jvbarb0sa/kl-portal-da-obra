import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { ManagedUser, ManagedUserStatus } from '@/types';
import { toast } from 'sonner';

type ManageUserFunctionUser = Omit<ManagedUser, 'status'> & Partial<Pick<ManagedUser, 'status'>>;

interface ManageUserListResponse {
  users?: ManageUserFunctionUser[];
  error?: string;
}

interface ManageUserActionResponse {
  error?: string;
  [key: string]: unknown;
}

function getErrorMessage(err: unknown) {
  return typeof err === 'object' && err !== null && 'message' in err
    ? String((err as { message?: string }).message || '')
    : '';
}

function deriveStatus(user: Pick<ManagedUser, 'isBanned' | 'emailConfirmedAt'>): ManagedUserStatus {
  if (user.isBanned) return 'banned';
  if (user.emailConfirmedAt) return 'active';
  return 'invited';
}

export function useManagedUsersQuery() {
  return useQuery({
    queryKey: ['managed-users'],
    queryFn: async (): Promise<ManagedUser[]> => {
      const { data, error } = await supabase.functions.invoke<ManageUserListResponse>('manage-user', {
        body: { action: 'list' },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      return (data.users || []).map((u): ManagedUser => ({
        ...u,
        status: deriveStatus(u),
      }));
    },
  });
}

export function useBanUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      const { data, error } = await supabase.functions.invoke<ManageUserActionResponse>('manage-user', {
        body: { action: 'ban', userId },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['managed-users'] });
      toast.success('Usuário suspenso');
    },
    onError: (err) => toast.error(getErrorMessage(err) || 'Erro ao suspender usuário'),
  });
}

export function useUnbanUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      const { data, error } = await supabase.functions.invoke<ManageUserActionResponse>('manage-user', {
        body: { action: 'unban', userId },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['managed-users'] });
      toast.success('Usuário reativado');
    },
    onError: (err) => toast.error(getErrorMessage(err) || 'Erro ao reativar usuário'),
  });
}

export function useDeleteManagedUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      const { data, error } = await supabase.functions.invoke<ManageUserActionResponse>('manage-user', {
        body: { action: 'delete', userId },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['managed-users'] });
      toast.success('Usuário excluído');
    },
    onError: (err) => toast.error(getErrorMessage(err) || 'Erro ao excluir usuário'),
  });
}

export function useResendInvite() {
  return useMutation({
    mutationFn: async (userId: string) => {
      const { data, error } = await supabase.functions.invoke<ManageUserActionResponse>('manage-user', {
        body: { action: 'resend_invite', userId },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => toast.success('Convite reenviado'),
    onError: (err) => toast.error(getErrorMessage(err) || 'Erro ao reenviar convite'),
  });
}

export interface UpdateUserPayload {
  userId: string;
  profile?: {
    fullName?: string;
    title?: string;
    phone?: string;
    avatarUrl?: string | null;
  };
  accountType?: 'client' | 'internal';
  clientLink?: { clientId: string; portalRole: string } | null;
}

export function useUpdateManagedUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateUserPayload) => {
      const { data, error } = await supabase.functions.invoke<ManageUserActionResponse>('manage-user', {
        body: { action: 'update', ...payload },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['managed-users'] });
      toast.success('Usuário atualizado');
    },
    onError: (err) => toast.error(getErrorMessage(err) || 'Erro ao atualizar usuário'),
  });
}
