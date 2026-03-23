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

            const statusColor = project.status === 'active' || project.status === 'completed'
              ? 'bg-emerald-500'
              : project.status === 'cooling' || project.status === 'paused'
                ? 'bg-amber-400'
                : 'bg-red-500';

            return (
              <Link
                key={project.id}
                to={`/client/projects/${project.id}`}
                className="group relative flex rounded-lg border border-border bg-card overflow-hidden transition-all hover:border-foreground/30 hover:shadow-card-hover"
              >
                {/* Status bar */}
                <div className={`w-[3px] shrink-0 ${statusColor}`} />

                <div className="flex-1 p-5 min-w-0">
                  {/* Header: title left, progress right */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-[18px] font-bold text-foreground leading-tight">{project.name}</h2>
                      <p className="text-[13px] text-muted-foreground mt-0.5">{client?.company}</p>
                    </div>
                    <span className="text-[28px] font-bold tabular-nums leading-none text-foreground/80 shrink-0">
                      {progress}<span className="text-[14px] font-semibold text-muted-foreground">%</span>
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-3 h-[3px] bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${statusColor}`}
                      style={{ width: `${Math.max(progress, 2)}%` }}
                    />
                  </div>

                  {/* Status + stage */}
                  <div className="flex items-center gap-2 mt-4">
                    <StatusBadge status={project.status} />
                    {currentStage && (
                      <>
                        <span className="text-muted-foreground/40">·</span>
                        <span className="text-[12px] text-muted-foreground">{currentStage.name}</span>
                      </>
                    )}
                  </div>

                  {/* Metadata line */}
                  <p className="text-[12px] text-muted-foreground mt-4 truncate">
                    {format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })}
                    {project.address && (
                      <>{' · '}{project.address}</>
                    )}
                  </p>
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
