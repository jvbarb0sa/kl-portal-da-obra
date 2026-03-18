import { projects, getClient, getProjectProgress, getProjectStages } from '@/data/mock';
import { StatusBadge } from '@/components/StatusBadge';
import { StageProgress } from '@/components/StageProgress';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Building2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Filter to only show client c1's projects for demo
const clientProjects = projects.filter(p => p.clientId === 'c1');

const ClientProjects = () => {
  const today = new Date();

  return (
    <div className="p-8 max-w-6xl">
      {/* Greeting */}
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-foreground tracking-tight">
          Olá, Ricardo 👋
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {format(today, "EEEE, dd 'de' MMMM", { locale: ptBR })} · {clientProjects.length} projetos ativos
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {clientProjects.map((project, i) => {
          const stages = getProjectStages(project.id);
          const progress = getProjectProgress(project.id);
          const currentStage = stages.find(s => s.id === project.currentStageId);

          return (
            <Link
              key={project.id}
              to={`/client/projects/${project.id}`}
              className="panel rounded-xl p-7 border-t-2 border-t-primary hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 group"
              style={{ animation: `fade-in 0.15s ease-out ${i * 0.08}s both` }}
            >
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mt-0.5">
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                      {project.name}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">{project.description}</p>
                  </div>
                </div>
                <StatusBadge status={project.status} />
              </div>

              {/* Progress */}
              <div className="mb-5">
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
                    <Calendar className="h-3.5 w-3.5" />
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
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default ClientProjects;
