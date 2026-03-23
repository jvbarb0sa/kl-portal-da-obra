import { getProjectStages, useProjectStore } from '@/stores/projectStore';
import { getClient } from '@/stores/clientStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { Link } from 'react-router-dom';
import { FolderKanban } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const ClientProjects = () => {
  const { projects } = useProjectStore();
  useChecklistStore();
  const clientProjects = projects;

  return (
    <div className="p-4 md:p-7 max-w-[1200px]">
      <p className="text-[12px] text-muted-foreground mb-5">
        {clientProjects.length} {clientProjects.length === 1 ? 'obra' : 'obras'}
      </p>

      {clientProjects.length === 0 ? (
        <p className="text-[13px] text-muted-foreground">Nenhuma obra vinculada ao seu perfil.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {clientProjects.map((project) => {
            const stages = getProjectStages(project.id);
            const progress = getProjectProgressWithChecklist(project.id);
            const currentStage = stages.find(s => s.id === project.currentStageId);
            const client = getClient(project.clientId);

            return (
              <Link
                key={project.id}
                to={`/client/projects/${project.id}`}
                className="block rounded-lg border border-border bg-card p-5 transition-colors hover:border-foreground/20"
              >
                <h2 className="text-[18px] font-bold text-foreground leading-tight">{project.name}</h2>
                <p className="text-[13px] text-muted-foreground mt-0.5">{client?.company}</p>

                <div className="flex items-center gap-2 mt-4">
                  <StatusBadge status={project.status} />
                  {currentStage && (
                    <>
                      <span className="text-muted-foreground/40">·</span>
                      <span className="text-[12px] text-muted-foreground">{currentStage.name}</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-3 mt-4">
                  <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-foreground/70"
                      style={{ width: `${Math.max(progress, 2)}%` }}
                    />
                  </div>
                  <span className="text-[12px] text-muted-foreground tabular-nums font-medium shrink-0">
                    {progress}%
                  </span>
                </div>

                <div className="mt-4 space-y-0.5">
                  <p className="text-[12px] text-foreground/80">
                    Prazo {format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })}
                  </p>
                  {project.address && (
                    <p className="text-[12px] text-muted-foreground truncate">{project.address}</p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ClientProjects;
