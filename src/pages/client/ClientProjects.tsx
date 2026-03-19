import { getProjectStages, useProjectStore } from '@/stores/projectStore';
import { getClient } from '@/stores/clientStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { StatusBadge } from '@/components/StatusBadge';
import { StageProgress } from '@/components/StageProgress';
import { EmptyState } from '@/components/EmptyState';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, FolderKanban } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const ClientProjects = () => {
  const { projects } = useProjectStore();
  useChecklistStore();
  // RLS already filters projects to only those accessible by the logged-in user
  const clientProjects = projects;

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6 md:mb-8">
        <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Minhas Obras</h1>
        <p className="text-sm text-muted-foreground mt-1">{clientProjects.length} projetos ativos</p>
      </div>

      {clientProjects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="Nenhuma obra encontrada"
          description="Suas obras aparecerão aqui assim que forem vinculadas ao seu perfil."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {clientProjects.map((project, i) => {
            const stages = getProjectStages(project.id);
            const progress = getProjectProgressWithChecklist(project.id);
            const currentStage = stages.find(s => s.id === project.currentStageId);

            return (
              <Link
                key={project.id}
                to={`/client/projects/${project.id}`}
                className="panel p-4 md:p-6 hover:shadow-card-hover active:bg-accent/30 transition-all duration-200 group"
                style={{ animation: `fade-in 0.15s ease-out ${i * 0.08}s both` }}
              >
                <div className="flex items-start justify-between mb-3 md:mb-4">
                  <div className="min-w-0 flex-1 mr-2">
                    <h2 className="text-sm md:text-base font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                      {project.name}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{project.description}</p>
                  </div>
                  <StatusBadge status={project.status} />
                </div>

                {/* Progress */}
                <div className="mb-3 md:mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground">Progresso geral</span>
                    <span className="font-mono-data text-sm font-semibold text-foreground">{progress}%</span>
                  </div>
                  <StageProgress stages={stages} currentStageId={project.currentStageId} />
                </div>

                {/* Meta */}
                <div className="flex items-center justify-between pt-3 md:pt-4 border-t border-border">
                  <div className="flex items-center gap-3 md:gap-4 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span className="font-mono-data">
                        {format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })}
                      </span>
                    </div>
                    {currentStage && (
                      <span className="text-xs text-muted-foreground truncate">
                        Etapa: <span className="text-foreground font-medium">{currentStage.name}</span>
                      </span>
                    )}
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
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
