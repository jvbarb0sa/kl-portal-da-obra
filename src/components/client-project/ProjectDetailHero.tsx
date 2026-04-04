import { Link } from 'react-router-dom';
import { StatusBadge } from '@/components/StatusBadge';
import { StageProgress } from '@/components/StageProgress';
import { OperationalInsight } from '@/components/OperationalInsight';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { ArrowLeft, FileDown, Loader2 } from 'lucide-react';
import type { Project, Stage } from '@/types';

interface ProjectDetailHeroProps {
  project: Project;
  stages: Stage[];
  progress: number;
  currentStage: Stage | undefined;
  nextStage: Stage | undefined;
  daysLeft: number;
  generatingReport: boolean;
  onGenerateReport: () => void;
}

export function ProjectDetailHero({
  project, stages, progress, currentStage, nextStage, daysLeft,
  generatingReport, onGenerateReport,
}: ProjectDetailHeroProps) {
  return (
    <>
      <div className="flex items-center justify-between mb-4 md:mb-6">
        <Link to="/client/projects" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Minhas Obras
        </Link>
        <Button variant="outline" size="sm" onClick={onGenerateReport} disabled={generatingReport} className="gap-1.5">
          {generatingReport ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
          Relatório
        </Button>
      </div>

      {/* Mobile Hero */}
      <div className="md:hidden space-y-4 mb-6">
        <div className="panel p-5">
          <div className="flex items-start justify-between mb-1">
            <h1 className="text-[17px] font-semibold text-foreground tracking-tight leading-tight flex-1 mr-3">
              {project.name}
            </h1>
            <StatusBadge status={project.status} />
          </div>
          <p className="text-xs text-muted-foreground mb-4 line-clamp-2">{project.description}</p>

          <div className="flex items-baseline justify-between mb-2">
            <span className="text-[12px] text-muted-foreground">
              {stages.filter(s => s.status === 'completed').length} de {stages.length} etapas concluídas
            </span>
            <span className="font-mono-data text-[13px] font-semibold text-foreground">{progress}%</span>
          </div>
          <StageProgress stages={stages} currentStageId={project.currentStageId} className="mb-4" />
          <OperationalInsight stages={stages} progress={progress} project={project} className="mb-4" />

          <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-[12px]">
            <div>
              <span className="text-muted-foreground/60">Etapa atual</span>
              <p className="text-foreground font-medium mt-0.5">{currentStage?.name || '-'}</p>
            </div>
            <div>
              <span className="text-muted-foreground/60">Prazo restante</span>
              <p className={cn('font-mono-data font-medium mt-0.5',
                daysLeft < 0 ? 'text-destructive' : daysLeft < 30 ? 'text-status-warning' : 'text-foreground'
              )}>
                {daysLeft < 0 ? `${Math.abs(daysLeft)}d atrasado` : `${daysLeft} dias`}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground/60">Entrega prevista</span>
              <p className="font-mono-data text-foreground mt-0.5">
                {format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })}
              </p>
            </div>
            {nextStage && (
              <div>
                <span className="text-muted-foreground/60">Próxima etapa</span>
                <p className="text-foreground font-medium mt-0.5 truncate">{nextStage.name}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Hero */}
      <div className="hidden md:block panel p-6 mb-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-xl font-semibold text-foreground tracking-tight">{project.name}</h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="text-[13px] text-muted-foreground max-w-2xl">{project.description}</p>
          </div>
          <div className="text-right shrink-0">
            <div className="flex items-baseline gap-1">
              <span className="font-mono-data text-2xl font-semibold text-foreground">{progress}</span>
              <span className="text-[13px] font-semibold text-muted-foreground">%</span>
            </div>
            <p className="text-[12px] text-muted-foreground">
              {stages.filter(s => s.status === 'completed').length} de {stages.length} etapas
            </p>
          </div>
        </div>

        <StageProgress stages={stages} currentStageId={project.currentStageId} className="mb-5" />
        <OperationalInsight stages={stages} progress={progress} project={project} className="mb-5" />

        <div className="grid grid-cols-4 gap-6 text-[12px]">
          <div>
            <span className="text-muted-foreground/60">Etapa atual</span>
            <p className="text-[13px] font-medium text-foreground mt-0.5">{currentStage?.name || '-'}</p>
          </div>
          <div>
            <span className="text-muted-foreground/60">Entrega prevista</span>
            <p className="text-[13px] font-mono-data text-foreground mt-0.5">
              {format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })}
            </p>
          </div>
          <div>
            <span className="text-muted-foreground/60">Próxima etapa</span>
            <p className="text-[13px] font-medium text-foreground mt-0.5">{nextStage?.name || 'Concluído'}</p>
          </div>
          <div>
            <span className="text-muted-foreground/60">Prazo restante</span>
            <p className={cn('text-[13px] font-mono-data font-medium mt-0.5',
              daysLeft < 0 ? 'text-destructive' : daysLeft < 30 ? 'text-status-warning' : 'text-foreground'
            )}>
              {daysLeft < 0 ? `${Math.abs(daysLeft)}d atrasado` : `${daysLeft} dias`}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
