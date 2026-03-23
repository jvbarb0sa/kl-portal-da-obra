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
  active: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-emerald-600/25',
  completed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-emerald-600/25',
  cooling: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-amber-600/25',
  paused: 'bg-muted text-muted-foreground ring-border',
  risk: 'bg-red-500/15 text-red-700 dark:text-red-300 ring-red-600/25',
  lost: 'bg-red-500/15 text-red-700 dark:text-red-300 ring-red-600/25',
};

const statusDotColor: Record<string, string> = {
  active: 'bg-emerald-500',
  completed: 'bg-emerald-500',
  cooling: 'bg-amber-500',
  paused: 'bg-muted-foreground/40',
  risk: 'bg-red-500',
  lost: 'bg-red-500',
};

const progressBarColor: Record<string, string> = {
  active: 'from-emerald-600 to-emerald-500',
  completed: 'from-emerald-600 to-emerald-500',
  cooling: 'from-amber-600 to-amber-500',
  paused: 'from-muted-foreground/50 to-muted-foreground/35',
  risk: 'from-red-600 to-red-500',
  lost: 'from-red-600 to-red-500',
};

const insightBgStyles: Record<InsightTone, string> = {
  positive: 'bg-emerald-50 border-emerald-200/60 text-emerald-800 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-200',
  neutral: 'bg-secondary border-border text-secondary-foreground',
  warning: 'bg-amber-50 border-amber-200/60 text-amber-800 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-200',
};

const insightDots: Record<InsightTone, string> = {
  positive: 'bg-emerald-500',
  neutral: 'bg-muted-foreground',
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
      className="group block rounded-xl border border-border bg-card shadow-[0_1px_4px_rgba(0,0,0,0.07),0_4px_12px_rgba(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_8px_28px_rgba(0,0,0,0.10),0_2px_8px_rgba(0,0,0,0.05)] hover:border-foreground/12 hover:-translate-y-0.5"
    >
      <div className="p-6 md:p-7">

        {/* ── HEADER ── */}
        <div className="flex items-start justify-between gap-4 mb-7">
          <div className="min-w-0">
            <h2 className="text-[17px] font-bold text-foreground leading-snug tracking-[-0.02em]">
              {project.name}
            </h2>
            <p className="text-[12px] text-muted-foreground mt-0.5">
              {client?.company}
            </p>
          </div>
          <span className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10.5px] font-bold uppercase tracking-wide ring-1 ring-inset ${statusBadgeStyles[project.status] || 'bg-muted text-muted-foreground ring-border'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${statusDotColor[project.status] || 'bg-muted-foreground/40'}`} />
            {statusLabels[project.status] || project.status}
          </span>
        </div>

        {/* ── PROGRESS ── */}
        <div className="mb-7">
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-[11.5px] text-muted-foreground">
              {hasStages
                ? `${completedStages} de ${totalStages} etapas concluídas`
                : 'Nenhuma etapa iniciada'}
            </span>
            <span className="font-mono text-[15px] font-bold text-foreground tabular-nums tracking-tight">
              {progress}%
            </span>
          </div>
          <div className="h-[7px] bg-foreground/[0.06] dark:bg-foreground/[0.1] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r transition-all duration-1000 ease-out ${progressBarColor[project.status] || 'from-primary to-primary'}`}
              style={{ width: `${Math.max(progress, 2)}%` }}
            />
          </div>
          {currentStage && (
            <p className="text-[11px] text-muted-foreground/60 mt-1.5">
              Etapa atual · {currentStage.name}
            </p>
          )}
        </div>

        {/* ── SITUAÇÃO OPERACIONAL ── */}
        <div className="mb-7">
          <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground/60 mb-1.5 block">
            Situação atual
          </span>
          <div className={`rounded-lg border px-3.5 py-2.5 ${insightBgStyles[insight.tone]}`}>
            <p className="text-[12.5px] font-semibold flex items-center gap-2.5">
              <span className={`w-[7px] h-[7px] rounded-full shrink-0 ${insightDots[insight.tone]}`} />
              {insight.text}
            </p>
          </div>
        </div>

        {/* ── INFO GRID ── */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 mb-7">
          <div>
            <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground/55 block">Início</span>
            <p className="font-mono text-[13px] text-foreground font-semibold mt-1 tabular-nums">
              {format(new Date(project.startDate), "dd MMM yyyy", { locale: ptBR })}
            </p>
          </div>
          <div>
            <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground/55 block">Entrega prevista</span>
            <p className="font-mono text-[13px] text-foreground font-semibold mt-1 tabular-nums">
              {format(deadline, "dd MMM yyyy", { locale: ptBR })}
            </p>
          </div>
          {project.address && (
            <div>
              <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground/55 block">Local</span>
              <p className="text-[13px] text-foreground font-semibold mt-1 truncate">{project.address}</p>
            </div>
          )}
          <div>
            <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground/55 block">Prazo restante</span>
            <p className={`font-mono text-[13px] font-semibold mt-1 tabular-nums ${
              daysLeft < 0 ? 'text-destructive' : daysLeft < 30 ? 'text-status-warning' : 'text-foreground'
            }`}>
              {daysLeft > 0 ? `${daysLeft} dias` : daysLeft === 0 ? 'Hoje' : `${Math.abs(daysLeft)}d atrasado`}
            </p>
          </div>
        </div>

        {/* ── TIMELINE ── */}
        <div className="mb-7">
          <div className="flex items-center justify-between text-[10px] text-muted-foreground/50 mb-2.5 font-mono font-medium tabular-nums">
            <span>{format(new Date(project.startDate), "MMM yy", { locale: ptBR })}</span>
            <span className="text-foreground/50 font-bold text-[10.5px] tracking-wide uppercase">Hoje</span>
            <span>{format(deadline, "MMM yy", { locale: ptBR })}</span>
          </div>
          <div className="relative h-[5px] bg-foreground/[0.07] dark:bg-foreground/[0.12] rounded-full overflow-visible">
            {/* Elapsed track */}
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-foreground/[0.10] dark:bg-foreground/[0.15]"
              style={{ width: `${timelinePos}%` }}
            />
            {/* Current position marker */}
            <div
              className="absolute top-1/2 -translate-y-1/2 w-[13px] h-[13px] rounded-full bg-foreground shadow-[0_0_0_3px_hsl(var(--card)),0_0_0_5.5px_hsl(var(--foreground)/0.12)] transition-all duration-700"
              style={{ left: `clamp(6px, ${timelinePos}%, calc(100% - 6px))` }}
            />
          </div>
        </div>

        {/* ── FOOTER ── */}
        <div className="flex items-center justify-between pt-5 border-t border-border/70">
          {microContext ? (
            <span className="text-[11px] text-muted-foreground/55">{microContext}</span>
          ) : (
            <span />
          )}
          <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-primary group-hover:gap-2.5 transition-all duration-300 ease-out">
            Acompanhar obra
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </div>

      </div>
    </Link>
  );
}
