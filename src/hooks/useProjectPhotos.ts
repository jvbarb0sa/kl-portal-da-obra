import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';

type ProjectPhotoRow = Tables<'project_photos'>;

export interface ProjectPhoto {
  id: string;
  projectId: string;
  stageId: string | null;
  url: string;
  caption: string | null;
  uploadedBy: string | null;
  createdAt: string;
}

export function useProjectPhotos(projectId: string) {
  return useQuery({
    queryKey: ['project_photos', projectId],
    queryFn: async (): Promise<ProjectPhoto[]> => {
      const { data, error } = await supabase
        .from('project_photos')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []).map((p: ProjectPhotoRow) => ({
        id: p.id,
        projectId: p.project_id,
        stageId: p.stage_id,
        url: p.url,
        caption: p.caption,
        uploadedBy: p.uploaded_by,
        createdAt: p.created_at,
      }));
    },
    enabled: !!projectId,
  });
}
