import { Link } from 'react-router-dom';
import { format, differenceInCalendarDays, formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getProjectStages, getProjectUpdates } from '@/stores/projectStore';
import { getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { getClient } from '@/stores/clientStore';
import { getOperationalInsight, type InsightTone } from '@/components/OperationalInsight';
import { ArrowRight } from 'lucide-react';
import type { Project } from '@/types';

// ── Status config ──

const statusLabels: Record<string, string> = {
  active: 'Em andamento',
  cooling: 'Aguardando',
  risk: 'Atenção necessária',
  lost: 'Cancelado',
  completed: 'Concluído',
  paused: 'Pausado',
};

const statusBadgeStyles: Record<string, string> = {
  active: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-emerald-500/20',
  completed: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-emerald-500/20',
  cooling: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/20',
  paused: 'bg-muted text-muted-foreground ring-border',
  risk: 'bg-red-500/10 text-red-600 dark:text-red-400 ring-red-500/20',
  lost: 'bg-red-500/10 text-red-600 dark:text-red-400 ring-red-500/20',
};

const progressBarColor: Record<string, string> = {
  active: 'from-emerald-500 to-emerald-400',
  completed: 'from-emerald-500 to-emerald-400',
  cooling: 'from-amber-500 to-amber-400',
  paused: 'from-muted-foreground/30 to-muted-foreground/20',
  risk: 'from-red-500 to-red-400',
  lost: 'from-red-500 to-red-400',
};

const insightBgStyles: Record<InsightTone, string> = {
  positive: 'bg-emerald-500/5 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  neutral: 'bg-muted text-muted-foreground',
  warning: 'bg-amber-500/8 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
};

const insightIcons: Record<InsightTone, string> = {
  positive: '●',
  neutral: '○',
  warning: '●',
};

// ── Timeline position ──

function getTimelinePosition(startDate: string, deadline: string): number {
  const start = new Date(startDate);
  const end = new Date(deadline);
  const now = new Date();
  const total = differenceInCalendarDays(end, start);
  if (total <= 0) return 100;
  const elapsed = differenceInCalendarDays(now, start);
  return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
}

// ── Component ──

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const stages = getProjectStages(project.id);
  const progress = getProjectProgressWithChecklist(project.id);
  const client = getClient(project.clientId);
  const currentStage = stages.find(s => s.id === project.currentStageId);
  const nextStage = stages.find(s => s.status === 'pending');
  const updates = getProjectUpdates(project.id).filter(u => u.isClientVisible);
  const latestUpdate = updates[0];

  const completedStages = stages.filter(s => s.status === 'completed').length;
  const totalStages = stages.length;
  const hasStages = totalStages > 0;

  const deadline = new Date(project.deadline);
  const daysLeft = differenceInCalendarDays(deadline, new Date());
  const timelinePos = getTimelinePosition(project.startDate, project.deadline);

  const insight = getOperationalInsight(stages, progress, project);

  // Micro-context: latest update or next stage
  const microContext = latestUpdate
    ? `Atualizado ${formatDistanceToNow(new Date(latestUpdate.createdAt), { locale: ptBR, addSuffix: true })}`
    : nextStage
      ? `Próxima: ${nextStage.name}`
      : null;

  return (
    <Link
      to={`/client/projects/${project.id}`}
      className="group block rounded-xl border border-border bg-card shadow-card transition-all duration-300 hover:shadow-card-hover hover:border-foreground/15 hover:-translate-y-[1px]"
    >
      <div className="p-6 md:p-7">

        {/* ── HEADER ── */}
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="min-w-0">
            <h2 className="text-[18px] font-bold text-foreground leading-tight tracking-[-0.02em]">
              {project.name}
            </h2>
            <p className="text-[13px] text-muted-foreground mt-1">
              {client?.company}
            </p>
          </div>
          <span className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold ring-1 ring-inset ${statusBadgeStyles[project.status] || 'bg-muted text-muted-foreground ring-border'}`}>
            {statusLabels[project.status] || project.status}
          </span>
        </div>

        {/* ── PROGRESS ── */}
        <div className="mb-5">
          <div className="flex items-baseline justify-between mb-2.5">
            <span className="text-[12px] text-muted-foreground">
              {hasStages
                ? `${completedStages} de ${totalStages} etapas concluídas`
                : 'Nenhuma etapa iniciada'}
            </span>
            <span className="font-mono-data text-[15px] font-bold text-foreground tabular-nums">
              {progress}%
            </span>
          </div>
          <div className="h-[5px] bg-muted/80 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ease-out ${progressBarColor[project.status] || 'from-primary to-primary'}`}
              style={{ width: `${Math.max(progress, 1.5)}%` }}
            />
          </div>
          {currentStage && (
            <p className="text-[11px] text-muted-foreground/60 mt-2">
              Etapa atual · {currentStage.name}
            </p>
          )}
        </div>

        {/* ── SITUAÇÃO OPERACIONAL (bloco destacado) ── */}
        <div className={`rounded-lg px-3.5 py-2.5 mb-5 ${insightBgStyles[insight.tone]}`}>
          <p className="text-[12px] font-semibold flex items-center gap-2">
            <span className="text-[8px] leading-none">{insightIcons[insight.tone]}</span>
            {insight.text}
          </p>
        </div>

        {/* ── INFO GRID ── */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-3.5 text-[12px] mb-5">
          <div>
            <span className="text-muted-foreground/50 text-[11px]">Início</span>
            <p className="font-mono-data text-foreground font-medium mt-0.5">
              {format(new Date(project.startDate), "dd MMM yyyy", { locale: ptBR })}
            </p>
          </div>
          <div>
            <span className="text-muted-foreground/50 text-[11px]">Entrega prevista</span>
            <p className="font-mono-data text-foreground font-medium mt-0.5">
              {format(deadline, "dd MMM yyyy", { locale: ptBR })}
            </p>
          </div>
          {project.address && (
            <div>
              <span className="text-muted-foreground/50 text-[11px]">Local</span>
              <p className="text-foreground font-medium mt-0.5 truncate">{project.address}</p>
            </div>
          )}
          <div>
            <span className="text-muted-foreground/50 text-[11px]">Prazo restante</span>
            <p className={`font-mono-data font-medium mt-0.5 ${
              daysLeft < 0 ? 'text-destructive' : daysLeft < 30 ? 'text-status-warning' : 'text-foreground'
            }`}>
              {daysLeft > 0 ? `${daysLeft} dias` : daysLeft === 0 ? 'Hoje' : `${Math.abs(daysLeft)}d atrasado`}
            </p>
          </div>
        </div>

        {/* ── TIMELINE ── */}
        <div className="mb-5">
          <div className="flex items-center justify-between text-[10px] text-muted-foreground/40 mb-2 font-mono-data">
            <span>{format(new Date(project.startDate), "MMM yy", { locale: ptBR })}</span>
            <span className="text-foreground/40 font-medium">Hoje</span>
            <span>{format(deadline, "MMM yy", { locale: ptBR })}</span>
          </div>
          <div className="relative h-[4px] bg-muted/60 rounded-full overflow-visible">
            {/* Elapsed track */}
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-foreground/10"
              style={{ width: `${timelinePos}%` }}
            />
            {/* Current position marker */}
            <div
              className="absolute top-1/2 -translate-y-1/2 w-[10px] h-[10px] rounded-full bg-foreground shadow-[0_0_0_3px_hsl(var(--card)),0_0_0_4px_hsl(var(--foreground)/0.2)]"
              style={{ left: `clamp(5px, ${timelinePos}%, calc(100% - 5px))` }}
            />
          </div>
        </div>

        {/* ── FOOTER: micro-context + CTA ── */}
        <div className="flex items-center justify-between pt-4 border-t border-border/50">
          {microContext ? (
            <span className="text-[11px] text-muted-foreground/60">{microContext}</span>
          ) : (
            <span />
          )}
          <span className="text-[12px] font-semibold text-primary flex items-center gap-1 group-hover:gap-2 transition-all duration-200">
            Acompanhar obra
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>

      </div>
    </Link>
  );
}
