import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  useClientsQuery, useTeamMembersQuery, useProjectsQuery, useStagesQuery,
  useUpdatesQuery, useCommentsQuery, useDocumentsQuery, useCallsQuery, useCostsQuery,
  usePaymentsQuery,
} from '@/hooks/useSupabaseData';
import { useRealtimeSync } from '@/hooks/useRealtimeSync';
import { hydrateClients } from '@/stores/clientStore';
import { hydrateTeamMembers } from '@/stores/teamStore';
import {
  hydrateProjects, hydrateStages, hydrateCalls, hydrateComments,
  hydrateDocuments, hydrateUpdates, hydrateCosts, hydratePayments,
} from '@/stores/projectStore';
import { RefreshCw } from 'lucide-react';

interface DataProviderProps {
  children: React.ReactNode;
}

export function DataProvider({ children }: DataProviderProps) {
  const [hydrated, setHydrated] = useState(false);
  useRealtimeSync();
  const clientsQ = useClientsQuery();
  const teamQ = useTeamMembersQuery();
  const projectsQ = useProjectsQuery();
  const stagesQ = useStagesQuery();
  const updatesQ = useUpdatesQuery();
  const commentsQ = useCommentsQuery();
  const documentsQ = useDocumentsQuery();
  const callsQ = useCallsQuery();
  const costsQ = useCostsQuery();
  const paymentsQ = usePaymentsQuery();

  const queries = [clientsQ, teamQ, projectsQ, stagesQ, updatesQ, commentsQ, documentsQ, callsQ, costsQ, paymentsQ];
  const isLoading = queries.some(q => q.isLoading);
  const hasError = queries.some(q => q.error);

  useEffect(() => {
    if (!isLoading && !hasError &&
        clientsQ.data && teamQ.data && projectsQ.data && stagesQ.data &&
        updatesQ.data && commentsQ.data && documentsQ.data && callsQ.data && costsQ.data && paymentsQ.data) {
      hydrateClients(clientsQ.data);
      hydrateTeamMembers(teamQ.data);
      hydrateProjects(projectsQ.data);
      hydrateStages(stagesQ.data);
      hydrateUpdates(updatesQ.data);
      hydrateComments(commentsQ.data);
      hydrateDocuments(documentsQ.data);
      hydrateCalls(callsQ.data);
      hydrateCosts(costsQ.data);
      hydratePayments(paymentsQ.data);
      setHydrated(true);
    }
  }, [isLoading, hasError, clientsQ.data, teamQ.data, projectsQ.data, stagesQ.data,
      updatesQ.data, commentsQ.data, documentsQ.data, callsQ.data, costsQ.data, paymentsQ.data]);

  const handleRetry = () => {
    queries.forEach(q => q.refetch());
  };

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
        <div className="text-center space-y-4">
          <p className="text-destructive font-medium">Erro ao carregar dados</p>
          <p className="text-sm text-muted-foreground">Verifique sua conexão e tente novamente.</p>
          <Button variant="outline" size="sm" onClick={handleRetry} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Tentar novamente
          </Button>
        </div>
      </div>
    );
  }

  if (!hydrated) return null;

  return <>{children}</>;
}
