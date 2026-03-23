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
  active: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-emerald-500/30',
  completed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-emerald-500/30',
  cooling: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-amber-500/30',
  paused: 'bg-muted text-muted-foreground ring-border',
  risk: 'bg-red-500/15 text-red-700 dark:text-red-300 ring-red-500/30',
  lost: 'bg-red-500/15 text-red-700 dark:text-red-300 ring-red-500/30',
};

const progressBarColor: Record<string, string> = {
  active: 'from-emerald-500 to-emerald-400',
  completed: 'from-emerald-500 to-emerald-400',
  cooling: 'from-amber-500 to-amber-400',
  paused: 'from-muted-foreground/40 to-muted-foreground/30',
  risk: 'from-red-500 to-red-400',
  lost: 'from-red-500 to-red-400',
};

const insightBgStyles: Record<InsightTone, string> = {
  positive: 'bg-emerald-500/8 border-emerald-500/15 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200',
  neutral: 'bg-muted/80 border-border text-foreground/70',
  warning: 'bg-amber-500/8 border-amber-500/15 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200',
};

const insightDots: Record<InsightTone, string> = {
  positive: 'bg-emerald-500',
  neutral: 'bg-muted-foreground/40',
  warning: 'bg-amber-500',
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

  const microContext = latestUpdate
    ? `Atualizado ${formatDistanceToNow(new Date(latestUpdate.createdAt), { locale: ptBR, addSuffix: true })}`
    : nextStage
      ? `Próxima: ${nextStage.name}`
      : null;

  return (
    <Link
      to={`/client/projects/${project.id}`}
      className="group block rounded-xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08),0_2px_6px_rgba(0,0,0,0.04)] hover:border-border hover:-translate-y-0.5"
    >
      <div className="p-6 md:p-7">

        {/* ── HEADER ── */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="min-w-0">
            <h2 className="text-[17px] font-bold text-foreground leading-snug tracking-[-0.02em]">
              {project.name}
            </h2>
            <p className="text-[12px] text-muted-foreground/70 mt-0.5 font-medium">
              {client?.company}
            </p>
          </div>
          <span className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10.5px] font-bold uppercase tracking-wide ring-1 ring-inset ${statusBadgeStyles[project.status] || 'bg-muted text-muted-foreground ring-border'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${
              project.status === 'active' || project.status === 'completed' ? 'bg-emerald-500' :
              project.status === 'cooling' ? 'bg-amber-500' :
              project.status === 'risk' || project.status === 'lost' ? 'bg-red-500' :
              'bg-muted-foreground/40'
            }`} />
            {statusLabels[project.status] || project.status}
          </span>
        </div>

        {/* ── PROGRESS ── */}
        <div className="mb-6">
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-[11.5px] text-muted-foreground font-medium">
              {hasStages
                ? `${completedStages} de ${totalStages} etapas concluídas`
                : 'Nenhuma etapa iniciada'}
            </span>
            <span className="font-mono text-[14px] font-bold text-foreground tabular-nums tracking-tight">
              {progress}%
            </span>
          </div>
          <div className="h-[6px] bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r transition-all duration-1000 ease-out ${progressBarColor[project.status] || 'from-primary to-primary'}`}
              style={{ width: `${Math.max(progress, 2)}%` }}
            />
          </div>
          {currentStage && (
            <p className="text-[11px] text-muted-foreground/50 mt-1.5 font-medium">
              Etapa atual · {currentStage.name}
            </p>
          )}
        </div>

        {/* ── SITUAÇÃO OPERACIONAL ── */}
        <div className="mb-6">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50 mb-1.5 block">
            Situação atual
          </span>
          <div className={`rounded-lg border px-3.5 py-2.5 ${insightBgStyles[insight.tone]}`}>
            <p className="text-[12px] font-semibold flex items-center gap-2">
              <span className={`w-[6px] h-[6px] rounded-full shrink-0 ${insightDots[insight.tone]}`} />
              {insight.text}
            </p>
          </div>
        </div>

        {/* ── INFO GRID ── */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-[12px] mb-6">
          <div>
            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground/50">Início</span>
            <p className="font-mono text-[13px] text-foreground font-semibold mt-0.5 tabular-nums">
              {format(new Date(project.startDate), "dd MMM yyyy", { locale: ptBR })}
            </p>
          </div>
          <div>
            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground/50">Entrega prevista</span>
            <p className="font-mono text-[13px] text-foreground font-semibold mt-0.5 tabular-nums">
              {format(deadline, "dd MMM yyyy", { locale: ptBR })}
            </p>
          </div>
          {project.address && (
            <div>
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground/50">Local</span>
              <p className="text-[13px] text-foreground font-semibold mt-0.5 truncate">{project.address}</p>
            </div>
          )}
          <div>
            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground/50">Prazo restante</span>
            <p className={`font-mono text-[13px] font-semibold mt-0.5 tabular-nums ${
              daysLeft < 0 ? 'text-destructive' : daysLeft < 30 ? 'text-status-warning' : 'text-foreground'
            }`}>
              {daysLeft > 0 ? `${daysLeft} dias` : daysLeft === 0 ? 'Hoje' : `${Math.abs(daysLeft)}d atrasado`}
            </p>
          </div>
        </div>

        {/* ── TIMELINE ── */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-[10px] text-muted-foreground/50 mb-2 font-mono font-medium tabular-nums">
            <span>{format(new Date(project.startDate), "MMM yy", { locale: ptBR })}</span>
            <span className="text-foreground/60 font-semibold text-[10px]">Hoje</span>
            <span>{format(deadline, "MMM yy", { locale: ptBR })}</span>
          </div>
          <div className="relative h-[5px] bg-muted rounded-full overflow-visible">
            {/* Elapsed track */}
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-foreground/12"
              style={{ width: `${timelinePos}%` }}
            />
            {/* Current position marker */}
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-foreground shadow-[0_0_0_3px_hsl(var(--card)),0_0_0_5px_hsl(var(--foreground)/0.15)] transition-all duration-700"
              style={{ left: `clamp(6px, ${timelinePos}%, calc(100% - 6px))` }}
            />
          </div>
        </div>

        {/* ── FOOTER ── */}
        <div className="flex items-center justify-between pt-5 border-t border-border/60">
          {microContext ? (
            <span className="text-[11px] text-muted-foreground/50 font-medium">{microContext}</span>
          ) : (
            <span />
          )}
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-primary group-hover:gap-2.5 transition-all duration-300 ease-out">
            Acompanhar obra
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </div>

      </div>
    </Link>
  );
}
