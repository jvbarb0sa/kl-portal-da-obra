import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { RelationshipSignal } from '@/lib/clientRelationship';

interface ClientRelationshipSignals {
  updates: RelationshipSignal[];
  documents: RelationshipSignal[];
  calls: RelationshipSignal[];
  approvals: RelationshipSignal[];
}

export function useClientRelationshipSignals(projectIds: string[]) {
  const idsKey = projectIds.slice().sort().join('|');

  return useQuery<ClientRelationshipSignals>({
    queryKey: ['client-relationship-signals', idsKey],
    queryFn: async () => {
      if (projectIds.length === 0) return { updates: [], documents: [], calls: [], approvals: [] };

      const [updatesResult, documentsResult, callsResult, approvalsResult] = await Promise.all([
        supabase.from('updates').select('id, project_id, title, created_at').in('project_id', projectIds).eq('is_client_visible', true).order('created_at', { ascending: false }).limit(80),
        supabase.from('documents').select('id, project_id, name, uploaded_at').in('project_id', projectIds).order('uploaded_at', { ascending: false }).limit(80),
        supabase.from('calls').select('id, project_id, title, date, status').in('project_id', projectIds).order('date', { ascending: false }).limit(80),
        supabase.from('approvals').select('id, project_id, title, created_at, status').in('project_id', projectIds).order('created_at', { ascending: false }).limit(80),
      ]);

      if (updatesResult.error) throw updatesResult.error;
      if (documentsResult.error) throw documentsResult.error;
      if (callsResult.error) throw callsResult.error;
      if (approvalsResult.error) throw approvalsResult.error;

      return {
        updates: (updatesResult.data || []).map((item) => ({ id: item.id, projectId: item.project_id, title: item.title, createdAt: item.created_at, kind: 'update' as const })),
        documents: (documentsResult.data || []).map((item) => ({ id: item.id, projectId: item.project_id, title: item.name, createdAt: item.uploaded_at, kind: 'document' as const })),
        calls: (callsResult.data || []).map((item) => ({ id: item.id, projectId: item.project_id, title: item.title, createdAt: item.date, kind: 'call' as const, status: item.status })),
        approvals: (approvalsResult.data || []).map((item) => ({ id: item.id, projectId: item.project_id, title: item.title, createdAt: item.created_at, kind: 'approval' as const, status: item.status })),
      };
    },
    enabled: projectIds.length > 0,
  });
}