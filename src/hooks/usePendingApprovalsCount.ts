import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

/**
 * Returns the total count of pending approvals across all projects
 * accessible to the current user.
 */
export function usePendingApprovalsCount(): number {
  const { data } = useQuery({
    queryKey: ['approvals-pending-count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('approvals')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending');
      if (error) throw error;
      return count ?? 0;
    },
    staleTime: 30_000,
  });
  return data ?? 0;
}
