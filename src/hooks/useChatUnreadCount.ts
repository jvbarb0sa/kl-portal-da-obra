import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/AuthProvider';

/**
 * Lightweight hook for sidebar badge, returns total unread message count.
 * Listens to realtime inserts on messages table to stay updated.
 */
export function useChatUnreadCount() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    const userId = user?.id;
    if (!userId) {
      setCount(0);
      return;
    }

    let cancelled = false;

    async function fetchUnread() {
      // Get all memberships
      const { data: memberships } = await supabase
        .from('conversation_members')
        .select('conversation_id, last_read_at')
        .eq('user_id', userId);

      if (cancelled || !memberships) return;

      let total = 0;
      for (const m of memberships) {
        if (!m.last_read_at) continue;
        const { count: c } = await supabase
          .from('messages')
          .select('id', { count: 'exact', head: true })
          .eq('conversation_id', m.conversation_id)
          .is('deleted_at', null)
          .gt('created_at', m.last_read_at)
          .neq('sender_id', userId);
        total += (c || 0);
      }

      if (!cancelled) setCount(total);
    }

    fetchUnread();

    // Realtime listener
    const channel = supabase
      .channel('sidebar-unread')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => {
        fetchUnread();
      })
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  return count;
}
