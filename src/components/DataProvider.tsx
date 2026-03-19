import { useEffect, useState } from 'react';
import { useClientsQuery, useTeamMembersQuery, useProjectsQuery, useStagesQuery } from '@/hooks/useSupabaseData';
import { hydrateClients } from '@/stores/clientStore';
import { hydrateTeamMembers } from '@/stores/teamStore';
import { hydrateProjects, hydrateStages } from '@/stores/projectStore';

interface DataProviderProps {
  children: React.ReactNode;
}

export function DataProvider({ children }: DataProviderProps) {
  const [hydrated, setHydrated] = useState(false);
  const clientsQ = useClientsQuery();
  const teamQ = useTeamMembersQuery();
  const projectsQ = useProjectsQuery();
  const stagesQ = useStagesQuery();

  const isLoading = clientsQ.isLoading || teamQ.isLoading || projectsQ.isLoading || stagesQ.isLoading;
  const hasError = clientsQ.error || teamQ.error || projectsQ.error || stagesQ.error;

  useEffect(() => {
    if (!isLoading && !hasError && clientsQ.data && teamQ.data && projectsQ.data && stagesQ.data) {
      hydrateClients(clientsQ.data);
      hydrateTeamMembers(teamQ.data);
      hydrateProjects(projectsQ.data);
      hydrateStages(stagesQ.data);
      setHydrated(true);
    }
  }, [isLoading, hasError, clientsQ.data, teamQ.data, projectsQ.data, stagesQ.data]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Carregando dados...</p>
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-2">
          <p className="text-destructive font-medium">Erro ao carregar dados</p>
          <p className="text-sm text-muted-foreground">Tente recarregar a página.</p>
        </div>
      </div>
    );
  }

  if (!hydrated) return null;

  return <>{children}</>;
}
