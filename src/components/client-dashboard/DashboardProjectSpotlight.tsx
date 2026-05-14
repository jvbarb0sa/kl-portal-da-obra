import { Link } from 'react-router-dom';
import { differenceInCalendarDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getProjectStages } from '@/stores/projectStore';
import { getProjectProgressWithChecklist, getStageProgressWithChecklist } from '@/stores/checklistStore';
import { getOperationalInsight } from '@/components/OperationalInsight';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { Project, Stage } from '@/types';
import { ArrowRight, ChevronRight, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

interface DashboardProjectSpotlightProps {
  project: Project;
  otherProjects: Project[];
  now: Date;
  pendingApprovals?: number;
  approvalsHref?: string;
}

/* ── Stage segments - elevated as primary visualization ── */
function StageSegments({ stages }: { stages: Stage[] }) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex gap-1 w-full">
        {stages.map((stage, i) => {
          const progress = getStageProgressWithChecklist(stage);
          const effectiveStatus = progress === 100 ? 'completed' : stage.status;
          const showPartial = effectiveStatus === 'in_progress' && progress > 0 && progress < 100;

          const colorMap: Record<string, string> = {
            completed: 'hsl(var(--foreground))',
            in_progress: 'hsl(var(--primary))',
            pending: 'hsl(var(--border))',
            blocked: 'hsl(var(--destructive))',
          };
          const color = colorMap[effectiveStatus] || 'hsl(var(--border))';

          return (
            <Tooltip key={stage.id}>
              <TooltipTrigger asChild>
                <div className="flex-1 flex flex-col gap-1.5 cursor-default group">
                  <div
                    className="w-full overflow-hidden transition-all duration-500"
                    style={{ height: 8, borderRadius: 4, background: 'hsl(var(--border))' }}
                  >
                    <div
                      className="h-full transition-all duration-700"
                      style={{
                        width: showPartial ? `${progress}%` : effectiveStatus === 'pending' ? '0%' : '100%',
                        background: color,
                        borderRadius: 4,
                      }}
                    />
                  </div>
                  <span
                    className="text-[11px] truncate transition-colors duration-150"
                    style={{
                      color: effectiveStatus === 'in_progress'
                        ? 'hsl(var(--foreground))'
                        : effectiveStatus === 'completed'
                          ? 'hsl(var(--muted-foreground))'
                          : 'hsl(var(--muted-foreground) / 0.5)',
                      fontWeight: effectiveStatus === 'in_progress' ? 600 : 500,
                    }}
                  >
                    {stage.name}
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="bg-foreground text-background" style={{ borderRadius: 6, padding: '4px 10px', fontSize: 11, fontWeight: 500 }}>
                {stage.name} · {progress}%
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}

/* ── Insight line ── */
/* ── Progress Ring (Apple Activity-style) ── */
function ProgressRing({ progress, size = 44 }: { progress: number; size?: number }) {
  const stroke = 4;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, progress)) / 100) * circumference;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--foreground))"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-foreground tabular-nums text-[11px] font-semibold">
        {progress}
      </span>
    </div>
  );
}

function InsightLine({ stages, progress, project }: { stages: Stage[]; progress: number; project: Project }) {
  const insight = getOperationalInsight(stages, progress, project);

  const iconMap: Record<string, React.ReactNode> = {
    positive: <CheckCircle2 style={{ width: 14, height: 14, color: 'hsl(var(--status-success))' }} />,
    warning: <AlertTriangle style={{ width: 14, height: 14, color: 'hsl(var(--status-warning))' }} />,
    neutral: null,
  };

  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground" style={{ fontSize: 12, fontWeight: 500 }}>
      {iconMap[insight.tone]}
      {insight.text}
    </span>
  );
}

/* ── Main Spotlight Card ── */
function SpotlightCard({ project, now, pendingApprovals = 0, approvalsHref }: { project: Project; now: Date; pendingApprovals?: number; approvalsHref?: string }) {
  const stages = getProjectStages(project.id);
  const progress = getProjectProgressWithChecklist(project.id);
  const daysLeft = differenceInCalendarDays(new Date(project.deadline), now);
  const currentStage = stages.find(s => s.status === 'in_progress');
  const completedCount = stages.filter(s => s.status === 'completed' || getStageProgressWithChecklist(s) === 100).length;

  return (
    <div className="bg-card overflow-hidden w-full rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.08)] ring-1 ring-border/40">
      {/* Header - project name + status + progress */}
      <div className="flex items-center justify-between px-5 pt-4 pb-4">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[22px] font-semibold text-foreground tracking-[-0.02em] leading-tight">
            {project.name}
          </h3>
          {currentStage && (
            <div className="flex items-center gap-1.5 mt-1">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
              <span className="text-[11px] text-muted-foreground">{currentStage.name}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Activity-style progress ring */}
          <div className="flex flex-col items-center gap-1">
            <ProgressRing progress={progress} />
            <span className="text-[10px] text-muted-foreground/70 tabular-nums">
              {completedCount}/{stages.length}
            </span>
          </div>
          <Link
            to={`/client/projects/${project.id}`}
            className="flex items-center justify-center bg-secondary rounded-[6px] hover:bg-accent transition-colors duration-150 min-h-11 min-w-11 md:h-8 md:w-8 md:min-h-0 md:min-w-0"
            aria-label="Abrir obra"
          >
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        </div>
      </div>

      {/* Stage segments - primary visualization */}
      <div className="px-5 pb-4">
        <StageSegments stages={stages} />
      </div>

      {/* Footer - insight + deadline */}
      <div className="flex items-center justify-between bg-secondary/40 border-t border-border/40 px-5 py-3">
        <InsightLine stages={stages} progress={progress} project={project} />
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5">
            {daysLeft < 0 ? (
              <AlertTriangle className="h-3 w-3 text-destructive" />
            ) : (
              <Clock className="h-3 w-3 text-muted-foreground/60" />
            )}
            <span
              className={`font-mono-data tabular-nums text-[11px] font-semibold ${
                daysLeft < 0
                  ? 'text-destructive'
                  : daysLeft < 30
                    ? 'text-[hsl(var(--status-warning))]'
                    : 'text-muted-foreground'
              }`}
            >
              {daysLeft < 0 ? `${Math.abs(daysLeft)}d acima do prazo` : `${daysLeft}d restantes`}
            </span>
          </div>
          {pendingApprovals > 0 && approvalsHref && (
            <Link
              to={approvalsHref}
              className="inline-flex items-center gap-1.5 rounded-[6px] bg-foreground px-2.5 py-1 text-[11px] font-semibold text-background transition-opacity hover:opacity-90"
            >
              Revisar {pendingApprovals} {pendingApprovals > 1 ? 'aprovações' : 'aprovação'}
              <ArrowRight className="h-3 w-3" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Compact card ── */
function CompactProjectCard({ project, now, index }: { project: Project; now: Date; index: number }) {
  const stages = getProjectStages(project.id);
  const progress = getProjectProgressWithChecklist(project.id);
  const daysLeft = differenceInCalendarDays(new Date(project.deadline), now);
  const currentStage = stages.find(s => s.status === 'in_progress');
  const nextStage = stages.find(s => s.status === 'pending');
  const stageLabel = currentStage?.name || nextStage?.name;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.1 + index * 0.06 }}
    >
      <Link
        to={`/client/projects/${project.id}`}
        className="group block bg-card border border-border rounded-[6px] px-4 py-3 transition-colors duration-150 hover:bg-accent/40"
      >
        <div className="flex items-center justify-between mb-2.5">
          <h4 className="truncate text-[13px] font-semibold text-foreground">{project.name}</h4>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-foreground font-mono-data tabular-nums text-[13px] font-semibold">
              {progress}%
            </span>
            <span
              className={`font-mono-data tabular-nums text-[10px] font-semibold ${
                daysLeft < 0
                  ? 'text-destructive'
                  : daysLeft < 30
                    ? 'text-[hsl(var(--status-warning))]'
                    : 'text-muted-foreground/70'
              }`}
            >
              {daysLeft < 0 ? `${Math.abs(daysLeft)}d` : `${daysLeft}d`}
            </span>
          </div>
        </div>
        {/* Mini progress */}
        <div className="flex gap-[2px] w-full mb-2">
          {stages.map(stage => {
            const p = getStageProgressWithChecklist(stage);
            const eff = p === 100 ? 'completed' : stage.status;
            const fill =
              eff === 'completed' ? '100%' : eff === 'in_progress' ? `${p}%` : '0%';
            const bgClass =
              eff === 'completed'
                ? 'bg-foreground'
                : eff === 'in_progress'
                  ? 'bg-primary'
                  : 'bg-transparent';
            return (
              <div key={stage.id} className="flex-1 h-[3px] rounded-[2px] bg-border overflow-hidden">
                <div className={`h-full transition-[width] duration-500 ${bgClass}`} style={{ width: fill }} />
              </div>
            );
          })}
        </div>
        {stageLabel && (
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className={`h-1 w-1 rounded-full ${currentStage ? 'bg-primary' : 'bg-border'}`} aria-hidden />
            <span className="truncate">
              {currentStage ? 'Em andamento' : 'Próxima'}:{' '}
              <span className="text-foreground/80 font-medium">{stageLabel}</span>
            </span>
          </div>
        )}
      </Link>
    </motion.div>
  );
}

/* ── Export ── */
export function DashboardProjectSpotlight({ project, otherProjects, now, pendingApprovals, approvalsHref }: DashboardProjectSpotlightProps) {
  return (
    <section className="space-y-2 w-full">
      <div className="flex items-center justify-between w-full">
        <h2 className="text-[15px] font-semibold text-foreground">
          {otherProjects.length > 0 ? 'Obra em destaque' : 'Sua obra'}
        </h2>
        {otherProjects.length > 0 && (
          <Link
            to="/client/projects"
            className="flex items-center gap-1 text-[12px] font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Ver todas <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>

      <SpotlightCard project={project} now={now} pendingApprovals={pendingApprovals} approvalsHref={approvalsHref} />

      {otherProjects.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 w-full pt-1">
          {otherProjects.map((p, i) => (
            <CompactProjectCard key={p.id} project={p} now={now} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}
