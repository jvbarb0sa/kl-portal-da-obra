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
                    style={{ height: 6, borderRadius: 3, background: 'hsl(var(--border))' }}
                  >
                    <div
                      className="h-full transition-all duration-700"
                      style={{
                        width: showPartial ? `${progress}%` : effectiveStatus === 'pending' ? '0%' : '100%',
                        background: color,
                        borderRadius: 3,
                      }}
                    />
                  </div>
                  <span
                    className="text-[9px] truncate transition-colors duration-150"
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
function SpotlightCard({ project, now }: { project: Project; now: Date }) {
  const stages = getProjectStages(project.id);
  const progress = getProjectProgressWithChecklist(project.id);
  const daysLeft = differenceInCalendarDays(new Date(project.deadline), now);
  const currentStage = stages.find(s => s.status === 'in_progress');
  const completedCount = stages.filter(s => s.status === 'completed' || getStageProgressWithChecklist(s) === 100).length;

  return (
    <div className="bg-card border border-border overflow-hidden w-full" style={{ borderRadius: 6 }}>
      {/* Header - project name + status + progress */}
      <div
        className="flex items-center justify-between"
        style={{ padding: '24px 28px 20px' }}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h3 className="truncate text-foreground" style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.3px' }}>
              {project.name}
            </h3>
          </div>
          {currentStage && (
            <div className="flex items-center gap-1.5">
              <div className="rounded-full" style={{ width: 6, height: 6, background: 'hsl(var(--primary))' }} />
              <span className="text-muted-foreground" style={{ fontSize: 12, fontWeight: 500 }}>
                {currentStage.name}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Progress number */}
          <div className="text-right">
            <span className="text-foreground tabular-nums" style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.5px', lineHeight: 1 }}>
              {progress}
            </span>
            <span className="text-muted-foreground" style={{ fontSize: 13, fontWeight: 600 }}>%</span>
            <p className="text-muted-foreground" style={{ fontSize: 10, marginTop: 2 }}>
              {completedCount}/{stages.length} etapas
            </p>
          </div>
          <Link
            to={`/client/projects/${project.id}`}
 className="flex items-center justify-center transition-[border-color,background-color] duration-[120ms] ease-out bg-secondary border border-border hover:bg-accent hover:border-border/80 hover:bg-muted/40"
            style={{ width: 36, height: 36, borderRadius: 6 }}
          >
            <ChevronRight className="text-muted-foreground" style={{ width: 16, height: 16 }} />
          </Link>
        </div>
      </div>

      {/* Stage segments - primary visualization */}
      <div style={{ padding: '0 28px 20px' }}>
        <StageSegments stages={stages} />
      </div>

      {/* Footer - insight + deadline */}
      <div
        className="flex items-center justify-between bg-secondary/50 border-t border-border/50"
        style={{ padding: '14px 28px' }}
      >
        <InsightLine stages={stages} progress={progress} project={project} />
        <div className="flex items-center gap-1.5 shrink-0">
          <Clock style={{ width: 12, height: 12, color: 'hsl(var(--muted-foreground) / 0.5)' }} />
          <span className="tabular-nums" style={{
            fontSize: 12, fontWeight: 600,
            color: daysLeft < 0 ? 'hsl(var(--destructive))' : daysLeft < 30 ? 'hsl(var(--status-warning))' : 'hsl(var(--muted-foreground))',
          }}>
            {daysLeft < 0 ? `${Math.abs(daysLeft)}d atrasado` : `${daysLeft}d restantes`}
          </span>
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
 className="group block bg-card border border-border transition-[border-color,background-color] duration-[120ms] ease-out hover:shadow-md hover:border-border/80 hover:border-border/80 hover:bg-muted/40 active:scale-[0.985]"
        style={{ borderRadius: 6, padding: '16px 20px' }}
      >
        <div className="flex items-center justify-between mb-3">
          <h4 className="truncate text-foreground" style={{ fontSize: 14, fontWeight: 600 }}>{project.name}</h4>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-foreground tabular-nums" style={{ fontSize: 14, fontWeight: 700 }}>
              {progress}%
            </span>
            <span
              className="tabular-nums shrink-0"
              style={{
                fontSize: 11, fontWeight: 600,
                ...(daysLeft < 0
                  ? { background: 'hsl(var(--destructive) / 0.1)', color: 'hsl(var(--destructive))', padding: '2px 8px', borderRadius: 6 }
                  : daysLeft < 30
                    ? { color: 'hsl(var(--status-warning))' }
                    : { color: 'hsl(var(--muted-foreground) / 0.6)' }),
              }}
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
            return (
              <div key={stage.id} className="flex-1 overflow-hidden" style={{ height: 3, borderRadius: 2, background: 'hsl(var(--border))' }}>
                <div className="h-full" style={{
                  width: eff === 'completed' ? '100%' : eff === 'in_progress' ? `${p}%` : '0%',
                  background: eff === 'completed' ? 'hsl(var(--foreground))' : eff === 'in_progress' ? 'hsl(var(--primary))' : 'transparent',
                  borderRadius: 2,
                  transition: 'width 500ms ease',
                }} />
              </div>
            );
          })}
        </div>
        {stageLabel && (
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <div className="rounded-full" style={{ width: 4, height: 4, background: currentStage ? 'hsl(var(--primary))' : 'hsl(var(--border))' }} />
            <span className="truncate">
              {currentStage ? 'Em andamento' : 'Próxima'}: <span className="text-foreground/80 font-medium">{stageLabel}</span>
            </span>
          </div>
        )}
      </Link>
    </motion.div>
  );
}

/* ── Export ── */
export function DashboardProjectSpotlight({ project, otherProjects, now }: DashboardProjectSpotlightProps) {
  return (
    <div className="space-y-3 w-full">
      <div className="flex items-center justify-between w-full">
        <h2 className="text-muted-foreground/60" style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
          {otherProjects.length > 0 ? 'Obra em destaque' : 'Sua obra'}
        </h2>
        {otherProjects.length > 0 && (
          <Link
            to="/client/projects"
            className="flex items-center gap-1 transition-colors duration-150 text-primary hover:text-primary/80"
            style={{ fontSize: 12, fontWeight: 600 }}
          >
            Ver todas <ArrowRight style={{ width: 12, height: 12 }} />
          </Link>
        )}
      </div>

      <SpotlightCard project={project} now={now} />

      {otherProjects.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
          {otherProjects.map((p, i) => (
            <CompactProjectCard key={p.id} project={p} now={now} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
