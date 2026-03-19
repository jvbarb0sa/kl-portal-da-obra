import { getProjectStages, useProjectStore } from '@/stores/projectStore';
import { getClient } from '@/stores/clientStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { StatusBadge } from '@/components/StatusBadge';
import { StageProgress } from '@/components/StageProgress';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Filter to only show client c1's projects for demo
const clientProjects = projects.filter(p => p.clientId === 'c1');

const ClientProjects = () => {
  useChecklistStore();
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Minhas Obras</h1>
        <p className="text-sm text-muted-foreground mt-1">{clientProjects.length} projetos ativos</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {clientProjects.map((project, i) => {
          const stages = getProjectStages(project.id);
          const progress = getProjectProgressWithChecklist(project.id);
          const currentStage = stages.find(s => s.id === project.currentStageId);

          return (
            <Link
              key={project.id}
              to={`/client/projects/${project.id}`}
              className="panel p-6 hover:shadow-card-hover transition-all duration-200 group"
              style={{ animation: `fade-in 0.15s ease-out ${i * 0.08}s both` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                    {project.name}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1">{project.description}</p>
                </div>
                <StatusBadge status={project.status} />
              </div>

              {/* Progress */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">Progresso geral</span>
                  <span className="font-mono-data text-sm font-semibold text-foreground">{progress}%</span>
                </div>
                <StageProgress stages={stages} currentStageId={project.currentStageId} />
              </div>

              {/* Meta */}
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span className="font-mono-data">
                      {format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })}
                    </span>
                  </div>
                  {currentStage && (
                    <span className="text-xs text-muted-foreground">
                      Etapa: <span className="text-foreground font-medium">{currentStage.name}</span>
                    </span>
                  )}
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default ClientProjects;
