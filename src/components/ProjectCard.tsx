import { Link } from 'react-router-dom';
import { format, differenceInCalendarDays, differenceInCalendarDays as diffDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getProjectStages } from '@/stores/projectStore';
import { getProjectProgressWithChecklist, getStageProgressWithChecklist } from '@/stores/checklistStore';
import { getClient } from '@/stores/clientStore';
import { ChevronRight } from 'lucide-react';
import type { Project, Stage } from '@/types';

// --- Status helpers ---

const statusLabels: Record<string, string> = {
  active: 'Em andamento',
  cooling: 'Aguardando',
  risk: 'Atenção necessária',
  lost: 'Cancelado',
  completed: 'Concluído',
  paused: 'Pausado',
};

const statusDotColor: Record<string, string> = {
  active: 'bg-emerald-500',
  completed: 'bg-emerald-500',
  cooling: 'bg-amber-400',
  paused: 'bg-muted-foreground/40',
  risk: 'bg-destructive',
  lost: 'bg-destructive',
};

const statusBarColor: Record<string, string> = {
  active: 'bg-emerald-500',
  completed: 'bg-emerald-500',
  cooling: 'bg-amber-400',
  paused: 'bg-muted-foreground/30',
  risk: 'bg-destructive',
  lost: 'bg-destructive',
};

// --- Operational insight ---

function getOperationalInsight(
  stages: Stage[],
  progress: number,
  project: Project
): { text: string; tone: 'positive' | 'neutral' | 'warning' } {
  const now = new Date();
  const deadline = new Date(project.deadline);
  const daysLeft = differenceInCalendarDays(deadline, now);

  // Check for blocked stages
  const blockedStages = stages.filter(s => s.status === 'blocked');
  if (blockedStages.length > 0) {
    return {
      text: `${blockedStages.length} ${blockedStages.length === 1 ? 'etapa bloqueada' : 'etapas bloqueadas'}`,
      tone: 'warning',
    };
  }

  // Check if behind schedule
  if (daysLeft < 30 && progress < 70) {
    return { text: 'Prazo próximo — progresso abaixo do esperado', tone: 'warning' };
  }

  if (project.status === 'risk') {
    return { text: 'Obra requer atenção', tone: 'warning' };
  }

  if (project.status === 'paused') {
    return { text: 'Obra temporariamente pausada', tone: 'neutral' };
  }

  if (progress === 0) {
    return { text: 'Aguardando início das atividades', tone: 'neutral' };
  }

  if (progress === 100) {
    return { text: 'Todas as etapas concluídas', tone: 'positive' };
  }

  return { text: 'Tudo dentro do planejado', tone: 'positive' };
}

// --- Timeline position ---

function getTimelinePosition(startDate: string, deadline: string): number {
  const start = new Date(startDate);
  const end = new Date(deadline);
  const now = new Date();
  const total = differenceInCalendarDays(end, start);
  if (total <= 0) return 100;
  const elapsed = differenceInCalendarDays(now, start);
  return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
}

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const stages = getProjectStages(project.id);
  const progress = getProjectProgressWithChecklist(project.id);
  const client = getClient(project.clientId);
  const currentStage = stages.find(s => s.id === project.currentStageId);

  const completedStages = stages.filter(s => s.status === 'completed').length;
  const totalStages = stages.length;

  const now = new Date();
  const deadline = new Date(project.deadline);
  const daysLeft = differenceInCalendarDays(deadline, now);
  const timelinePos = getTimelinePosition(project.startDate, project.deadline);

  const insight = getOperationalInsight(stages, progress, project);

  const insightColors = {
    positive: 'text-emerald-600 dark:text-emerald-400',
    neutral: 'text-muted-foreground',
    warning: 'text-amber-600 dark:text-amber-400',
  };

  return (
    <Link
      to={`/client/projects/${project.id}`}
      className="group block rounded-lg border border-border bg-card transition-all duration-200 hover:border-foreground/20 hover:shadow-card-hover"
    >
      <div className="p-5 md:p-6">
        {/* ── HEADER ── */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="min-w-0">
            <h2 className="text-[17px] font-bold text-foreground leading-snug tracking-tight">
              {project.name}
            </h2>
            <p className="text-[13px] text-muted-foreground mt-0.5">
              {client?.company}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
            <span className={`w-2 h-2 rounded-full ${statusDotColor[project.status] || 'bg-muted-foreground'}`} />
            <span className="text-[12px] font-medium text-foreground/70">
              {statusLabels[project.status] || project.status}
            </span>
          </div>
        </div>

        {/* ── PROGRESSO ── */}
        <div className="mb-5">
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-[12px] text-muted-foreground">
              {completedStages} de {totalStages} {totalStages === 1 ? 'etapa concluída' : 'etapas concluídas'}
            </span>
            <span className="font-mono-data text-[13px] font-semibold text-foreground tabular-nums">
              {progress}%
            </span>
          </div>
          <div className="h-[4px] bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out ${statusBarColor[project.status] || 'bg-primary'}`}
              style={{ width: `${Math.max(progress, 1)}%` }}
            />
          </div>
          {currentStage && (
            <p className="text-[12px] text-muted-foreground/70 mt-1.5">
              Etapa atual: {currentStage.name}
            </p>
          )}
        </div>

        {/* ── SITUAÇÃO OPERACIONAL ── */}
        <div className={`text-[12px] font-medium mb-5 ${insightColors[insight.tone]}`}>
          {insight.tone === 'positive' && '✓ '}
          {insight.tone === 'warning' && '⚠ '}
          {insight.text}
        </div>

        {/* ── INFORMAÇÕES PRINCIPAIS ── */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-[12px] mb-5">
          <div>
            <span className="text-muted-foreground/60">Início</span>
            <p className="font-mono-data text-foreground mt-0.5">
              {format(new Date(project.startDate), "dd MMM yyyy", { locale: ptBR })}
            </p>
          </div>
          <div>
            <span className="text-muted-foreground/60">Entrega prevista</span>
            <p className="font-mono-data text-foreground mt-0.5">
              {format(deadline, "dd MMM yyyy", { locale: ptBR })}
            </p>
          </div>
          {project.address && (
            <div>
              <span className="text-muted-foreground/60">Local</span>
              <p className="text-foreground mt-0.5 truncate">{project.address}</p>
            </div>
          )}
          <div>
            <span className="text-muted-foreground/60">Prazo restante</span>
            <p className={`font-mono-data mt-0.5 ${daysLeft < 30 ? 'text-amber-600 dark:text-amber-400' : 'text-foreground'}`}>
              {daysLeft > 0 ? `${daysLeft} dias` : daysLeft === 0 ? 'Hoje' : `${Math.abs(daysLeft)}d atrasado`}
            </p>
          </div>
        </div>

        {/* ── MINI TIMELINE ── */}
        <div className="mb-5">
          <div className="flex items-center justify-between text-[10px] text-muted-foreground/50 mb-1.5">
            <span>{format(new Date(project.startDate), "MMM yy", { locale: ptBR })}</span>
            <span>Hoje</span>
            <span>{format(deadline, "MMM yy", { locale: ptBR })}</span>
          </div>
          <div className="relative h-[3px] bg-muted rounded-full">
            <div
              className="absolute inset-y-0 left-0 bg-foreground/15 rounded-full"
              style={{ width: `${timelinePos}%` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-[7px] h-[7px] rounded-full bg-foreground/70 border-2 border-card"
              style={{ left: `${timelinePos}%`, marginLeft: '-3.5px' }}
            />
          </div>
        </div>

        {/* ── CTA ── */}
        <div className="flex items-center justify-end">
          <span className="text-[12px] font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1">
            Acompanhar obra
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
