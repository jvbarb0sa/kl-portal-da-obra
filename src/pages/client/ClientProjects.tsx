import { getProjectStages, useProjectStore } from '@/stores/projectStore';
import { getClient } from '@/stores/clientStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { StatusBadge } from '@/components/StatusBadge';
import { StageProgress } from '@/components/StageProgress';
import { EmptyState } from '@/components/EmptyState';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, FolderKanban, MapPin, User } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { formatCurrency } from '@/lib/utils';

const ClientProjects = () => {
  const { projects } = useProjectStore();
  useChecklistStore();
  const clientProjects = projects;

  return (
    <div className="p-4 md:p-7 max-w-[1200px]">
      <div className="mb-6">
        <h1 className="text-[22px] font-bold text-foreground" style={{ letterSpacing: '-0.3px' }}>Minhas Obras</h1>
        <p className="text-[13px] text-muted-foreground mt-1">
          {clientProjects.length} {clientProjects.length === 1 ? 'projeto ativo' : 'projetos ativos'}
        </p>
      </div>
      <div className="border-b border-border mb-6" />

      {clientProjects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="Nenhuma obra encontrada"
          description="Suas obras aparecerão aqui assim que forem vinculadas ao seu perfil pela equipe KL."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
          {clientProjects.map((project, i) => {
            const stages = getProjectStages(project.id);
            const progress = getProjectProgressWithChecklist(project.id);
            const currentStage = stages.find(s => s.id === project.currentStageId);
            const client = getClient(project.clientId);

            return (
              <div
                key={project.id}
                className="panel overflow-hidden hover-lift"
                style={{ borderRadius: '14px', animation: `fade-in 0.15s ease-out ${i * 0.06}s both` }}
              >
                {/* Top color bar */}
                <div className="h-1.5" style={{ background: 'linear-gradient(90deg, hsl(var(--navy)), hsl(var(--navy-light)))' }} />

                {/* Body */}
                <div className="p-5 pb-4">
                  <h2 className="text-[16px] font-bold text-foreground mb-0.5">{project.name}</h2>
                  <p className="text-[13px] text-muted-foreground">{client?.company}</p>

                  <div className="border-b border-border my-3.5" style={{ borderColor: 'hsl(214 25% 96%)' }} />

                  {/* Status + Progress */}
                  <div className="flex items-center justify-between mb-2">
                    <StatusBadge status={project.status} />
                    <span className="text-[11px] text-muted-foreground/60">
                      {progress === 0 ? 'Aguardando início' : `${progress}% concluído`}
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden mb-1">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(progress, 2)}%`,
                        background: 'linear-gradient(90deg, hsl(var(--navy)), hsl(var(--navy-light)))',
                      }}
                    />
                  </div>
                  {currentStage && (
                    <p className="text-[11px] text-muted-foreground/60 italic mt-1">
                      Etapa atual: {currentStage.name}
                    </p>
                  )}

                  <div className="border-b border-border my-3.5" style={{ borderColor: 'hsl(214 25% 96%)' }} />

                  {/* Info grid */}
                  <div className="grid grid-cols-2 gap-y-2.5 gap-x-4">
                    <div>
                      <p className="text-[10px] uppercase text-muted-foreground/60 font-medium tracking-wide mb-0.5">
                        <Calendar className="h-3 w-3 inline mr-1" />Previsão
                      </p>
                      <p className="text-[12px] text-foreground font-mono-data">
                        {format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })}
                      </p>
                    </div>
                    {project.address && (
                      <div>
                        <p className="text-[10px] uppercase text-muted-foreground/60 font-medium tracking-wide mb-0.5">
                          <MapPin className="h-3 w-3 inline mr-1" />Local
                        </p>
                        <p className="text-[12px] text-foreground truncate">{project.address}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-5 py-3 border-t" style={{ background: 'hsl(214 20% 98%)', borderColor: 'hsl(214 25% 96%)' }}>
                  <span className="text-[12px] text-muted-foreground">
                    Início: {format(new Date(project.startDate), "dd MMM yyyy", { locale: ptBR })}
                  </span>
                  <Link
                    to={`/client/projects/${project.id}`}
                    className="text-[12px] font-semibold text-foreground hover:text-primary transition-colors flex items-center gap-1"
                  >
                    Ver detalhes <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ClientProjects;