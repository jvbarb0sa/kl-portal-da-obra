import { useEffect, useCallback, useRef } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { playNotificationSound } from '@/lib/notificationSound';

export interface DbNotification {
  id: string;
  user_id: string;
  type: string;
  priority: string;
  title: string;
  body: string;
  deep_link: string | null;
  project_id: string | null;
  read: boolean;
  created_at: string;
  metadata: Record<string, unknown>;
}

export function useNotifications(userId: string | null) {
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['db-notifications', userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return (data || []) as unknown as DbNotification[];
    },
    enabled: !!userId,
    staleTime: 30_000,
  });

  // Realtime subscription for new notifications
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`notif-realtime-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const newNotif = payload.new as unknown as DbNotification;
          queryClient.setQueryData<DbNotification[]>(
            ['db-notifications', userId],
            (old = []) => [newNotif, ...old].slice(0, 50)
          );
          // Play sound for high/critical
          if (newNotif.priority === 'high' || newNotif.priority === 'critical') {
            playNotificationSound();
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const updated = payload.new as unknown as DbNotification;
          queryClient.setQueryData<DbNotification[]>(
            ['db-notifications', userId],
            (old = []) => old.map((n) => (n.id === updated.id ? updated : n))
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, queryClient]);

  const markReadMutation = useMutation({
    mutationFn: async (notifId: string) => {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true } as any)
        .eq('id', notifId);
      if (error) throw error;
    },
    onMutate: async (notifId) => {
      queryClient.setQueryData<DbNotification[]>(
        ['db-notifications', userId],
        (old = []) => old.map((n) => (n.id === notifId ? { ...n, read: true } : n))
      );
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      if (!userId) return;
      const { error } = await supabase
        .from('notifications')
        .update({ read: true } as any)
        .eq('user_id', userId)
        .eq('read', false);
      if (error) throw error;
    },
    onMutate: async () => {
      queryClient.setQueryData<DbNotification[]>(
        ['db-notifications', userId],
        (old = []) => old.map((n) => ({ ...n, read: true }))
      );
    },
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return {
    notifications,
    unreadCount,
    isLoading,
    markAsRead: useCallback((id: string) => markReadMutation.mutate(id), [markReadMutation]),
    markAllAsRead: useCallback(() => markAllReadMutation.mutate(), [markAllReadMutation]),
  };
}
