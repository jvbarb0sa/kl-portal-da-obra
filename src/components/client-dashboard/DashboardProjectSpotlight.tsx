import { Link } from 'react-router-dom';
import { differenceInCalendarDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getProjectStages } from '@/stores/projectStore';
import { getProjectProgressWithChecklist, getStageProgressWithChecklist } from '@/stores/checklistStore';
import { getOperationalInsight } from '@/components/OperationalInsight';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { Project, Stage } from '@/types';

interface DashboardProjectSpotlightProps {
  project: Project;
  otherProjects: Project[];
  now: Date;
}

/* ── Status badge ── */
const statusMap: Record<string, { label: string; border: string; text: string }> = {
  active:    { label: 'Em andamento', border: 'hsl(142 69% 88%)', text: 'hsl(142 71% 45%)' },
  cooling:   { label: 'Aguardando',   border: 'hsl(48 96% 76%)',  text: 'hsl(32 95% 44%)' },
  risk:      { label: 'Atenção',      border: 'hsl(0 93% 87%)',   text: 'hsl(0 72% 51%)' },
  completed: { label: 'Concluído',    border: 'hsl(142 69% 88%)', text: 'hsl(142 71% 45%)' },
  paused:    { label: 'Pausado',      border: 'hsl(214 20% 88%)', text: 'hsl(215 14% 52%)' },
  lost:      { label: 'Cancelado',    border: 'hsl(0 93% 87%)',   text: 'hsl(0 72% 51%)' },
};

function OutlineBadge({ status }: { status: string }) {
  const s = statusMap[status] || statusMap.active;
  return (
    <span
      className="inline-flex items-center shrink-0 text-[12px] font-semibold leading-4"
      style={{
        border: `1.5px solid ${s.border}`,
        color: s.text,
        borderRadius: 20,
        padding: '3px 12px',
        letterSpacing: '-0.01em',
      }}
    >
      {s.label}
    </span>
  );
}

/* ── Stage segments with tooltips ── */
const stageColor: Record<string, string> = {
  completed: '#10b981',
  in_progress: '#3b82f6',
  pending: '#e2e8f0',
  blocked: '#ef4444',
};

function StageSegments({ stages }: { stages: Stage[] }) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex gap-[2px]">
        {stages.map(stage => {
          const progress = getStageProgressWithChecklist(stage);
          const effectiveStatus = progress === 100 ? 'completed' : stage.status;
          const color = stageColor[effectiveStatus] || '#e2e8f0';
          const showPartial = effectiveStatus === 'in_progress' && progress > 0 && progress < 100;

          return (
            <Tooltip key={stage.id}>
              <TooltipTrigger asChild>
                <div
                  className="flex-1 rounded-full overflow-hidden cursor-default"
                  style={{ height: 5, background: '#f1f5f9' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: showPartial ? `${progress}%` : effectiveStatus === 'pending' ? '0%' : '100%',
                      background: color,
                    }}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs font-medium">
                {stage.name} · {progress}%
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}

/* ── Timeline mini with semantic colors ── */
function TimelineMini({ startDate, deadline, now }: { startDate: string; deadline: string; now: Date }) {
  const start = new Date(startDate);
  const end = new Date(deadline);
  const total = end.getTime() - start.getTime();
  const elapsed = now.getTime() - start.getTime();
  const pct = total > 0 ? Math.min(100, Math.max(0, (elapsed / total) * 100)) : 0;
  const daysLeft = differenceInCalendarDays(end, now);

  // Semantic color based on deadline proximity
  const trackColor = daysLeft < 0 ? '#ef4444' : daysLeft < 30 ? '#f59e0b' : '#3b82f6';
  const haloColor = daysLeft < 0 ? '#fecaca' : daysLeft < 30 ? '#fde68a' : '#bfdbfe';

  return (
    <div className="flex items-center gap-2.5">
      <span className="text-[11px] font-medium text-muted-foreground/60 min-w-[36px]">
        {format(start, 'MMM yy', { locale: ptBR })}
      </span>
      <div className="flex-1 relative" style={{ height: 4 }}>
        <div className="absolute inset-0 rounded-full bg-border/40" />
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: trackColor }}
        />
        {/* Today dot — double halo */}
        <div
          className="absolute top-1/2 -translate-y-1/2"
          style={{
            left: `${pct}%`,
            marginLeft: -5,
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: trackColor,
            border: '2px solid #ffffff',
            boxShadow: `0 0 0 2px ${haloColor}`,
          }}
        />
      </div>
      <span className="text-[11px] font-medium text-muted-foreground/60 min-w-[36px] text-right">
        {format(end, 'MMM yy', { locale: ptBR })}
      </span>
    </div>
  );
}

/* ── Insight line with Lucide icons ── */
function InsightLine({ stages, progress, project }: { stages: Stage[]; progress: number; project: Project }) {
  const insight = getOperationalInsight(stages, progress, project);

  const iconMap: Record<string, React.ReactNode> = {
    positive: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />,
    warning: <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />,
    neutral: null,
  };

  const colorMap: Record<string, string> = {
    positive: 'text-emerald-600',
    warning: 'text-amber-600',
    neutral: 'text-muted-foreground/60',
  };

  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[13px] font-semibold', colorMap[insight.tone])}>
      {iconMap[insight.tone]}
      {insight.text}
    </span>
  );
}

/* ── Progress value color ── */
function progressColor(v: number) {
  if (v >= 70) return 'text-emerald-600';
  if (v < 30) return 'text-amber-600';
  return 'text-foreground';
}

/* ── Main Spotlight Card ── */
function SpotlightCard({ project, now }: { project: Project; now: Date }) {
  const stages = getProjectStages(project.id);
  const progress = getProjectProgressWithChecklist(project.id);
  const daysLeft = differenceInCalendarDays(new Date(project.deadline), now);

  return (
    <Link
      to={`/client/projects/${project.id}`}
      className={cn(
        'group block bg-card border border-border/60 rounded-2xl transition-all duration-200',
        'hover:border-border hover:shadow-[0_4px_24px_rgba(0,0,0,0.05)]'
      )}
      style={{ padding: '28px 32px' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-6">
        <h3 className="truncate text-[18px] font-bold text-foreground tracking-tight">
          {project.name}
        </h3>
        <div className="flex items-center gap-2.5 shrink-0">
          <OutlineBadge status={project.status} />
          <ArrowRight
            className="h-4 w-4 text-muted-foreground/40 transition-transform duration-150 group-hover:translate-x-1"
          />
        </div>
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="section-label">Progresso</span>
          <span className={cn('text-[26px] font-bold font-mono-data tracking-tight leading-none', progressColor(progress))}>
            {progress}%
          </span>
        </div>

        {/* Main bar */}
        <div className="h-[7px] rounded bg-muted/60 overflow-hidden mb-1.5">
          <div
            className="relative h-full rounded overflow-hidden transition-all duration-700"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #e8472a 0%, #f06040 100%)',
            }}
          >
            {progress > 0 && progress < 100 && (
              <div
                className="absolute inset-0 animate-[shimmer_2.5s_ease-in-out_infinite]"
                style={{
                  background: 'linear-gradient(90deg, transparent 0%, hsla(0,0%,100%,0.2) 50%, transparent 100%)',
                  backgroundSize: '200% 100%',
                }}
              />
            )}
          </div>
        </div>

        {/* Stage segments */}
        <StageSegments stages={stages} />
      </div>

      {/* Timeline */}
      <div className="mb-4">
        <TimelineMini startDate={project.startDate} deadline={project.deadline} now={now} />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-3 pt-4 border-t border-border/40">
        <InsightLine stages={stages} progress={progress} project={project} />
        <span
          className={cn(
            'shrink-0 text-[13px] font-semibold tracking-tight',
            daysLeft < 0 ? 'text-destructive' : daysLeft < 30 ? 'text-amber-500' : 'text-muted-foreground/60'
          )}
        >
          {daysLeft < 0 ? `${Math.abs(daysLeft)}d atraso` : `${daysLeft}d restantes`}
        </span>
      </div>
    </Link>
  );
}

/* ── Compact card ── */
function CompactProjectCard({ project, now }: { project: Project; now: Date }) {
  const progress = getProjectProgressWithChecklist(project.id);
  const daysLeft = differenceInCalendarDays(new Date(project.deadline), now);

  return (
    <Link
      to={`/client/projects/${project.id}`}
      className={cn(
        'group block bg-card border border-border/60 rounded-xl transition-all duration-200',
        'hover:border-border hover:shadow-[0_2px_12px_rgba(0,0,0,0.04)]'
      )}
      style={{ padding: '16px 20px' }}
    >
      <div className="flex items-center justify-between mb-2.5">
        <h4 className="truncate text-[14px] font-semibold text-foreground">{project.name}</h4>
        <OutlineBadge status={project.status} />
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 overflow-hidden h-[5px] rounded-full bg-muted/60">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #e8472a 0%, #f06040 100%)',
            }}
          />
        </div>
        <span className="text-[13px] font-bold font-mono-data text-foreground min-w-[32px] text-right">
          {progress}%
        </span>
        <span
          className={cn(
            'shrink-0 text-[11px] font-semibold',
            daysLeft < 0
              ? 'bg-red-50 text-destructive px-2 py-0.5 rounded-full'
              : daysLeft < 30
                ? 'text-amber-500'
                : 'text-muted-foreground/60'
          )}
        >
          {daysLeft < 0 ? `${Math.abs(daysLeft)}d` : `${daysLeft}d`}
        </span>
      </div>
    </Link>
  );
}

/* ── Export ── */
export function DashboardProjectSpotlight({ project, otherProjects, now }: DashboardProjectSpotlightProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="section-label">
          {otherProjects.length > 0 ? 'Obra em destaque' : 'Sua obra'}
        </h2>
        {otherProjects.length > 0 && (
          <Link
            to="/client/projects"
            className="flex items-center gap-1 text-[12px] font-semibold text-primary hover:text-primary/80 transition-colors"
          >
            Ver todas <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>

      <SpotlightCard project={project} now={now} />

      {otherProjects.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {otherProjects.map(p => (
            <CompactProjectCard key={p.id} project={p} now={now} />
          ))}
        </div>
      )}
    </div>
  );
}
