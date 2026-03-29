import { Link } from 'react-router-dom';
import { differenceInCalendarDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getProjectStages } from '@/stores/projectStore';
import { getProjectProgressWithChecklist, getStageProgressWithChecklist } from '@/stores/checklistStore';
import { getOperationalInsight } from '@/components/OperationalInsight';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { Project, Stage } from '@/types';
import { ArrowRight, ChevronRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { motion, useMotionValue, useTransform, animate as motionAnimate } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

interface DashboardProjectSpotlightProps {
  project: Project;
  otherProjects: Project[];
  now: Date;
}

/* ── Status badge — coral for active, no teal ── */
const statusMap: Record<string, { label: string; border: string; text: string; bg: string }> = {
  active:    { label: 'Em andamento', border: '#e8472a', text: '#e8472a', bg: 'rgba(232,71,42,0.1)' },
  cooling:   { label: 'Aguardando',   border: '#f59e0b', text: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  risk:      { label: 'Atenção',      border: '#DC2626', text: '#DC2626', bg: 'rgba(220,38,38,0.12)' },
  completed: { label: 'Concluído',    border: '#10b981', text: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  paused:    { label: 'Pausado',      border: '#a0aec0', text: '#718096', bg: 'rgba(160,174,192,0.1)' },
  lost:      { label: 'Cancelado',    border: '#DC2626', text: '#DC2626', bg: 'rgba(220,38,38,0.12)' },
};

function OutlineBadge({ status }: { status: string }) {
  const s = statusMap[status] || statusMap.active;
  return (
    <span
      className="inline-flex items-center shrink-0 dark:opacity-90"
      style={{
        border: `1.5px solid ${s.border}`,
        color: s.text,
        background: s.bg,
        borderRadius: 20,
        padding: '5px 14px',
        fontSize: 12,
        fontWeight: 600,
      }}
    >
      {s.label}
    </span>
  );
}

/* ── Animated progress bar ── */
function AnimatedProgressBar({ value, height = 6, delay = 350 }: { value: number; height?: number; delay?: number }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  return (
    <div className="bg-muted" style={{ width: '100%', height, borderRadius: height / 2, overflow: 'hidden' }}>
      <div
        style={{
          height: '100%',
          width: `${width}%`,
          background: '#e8472a',
          borderRadius: height / 2,
          transition: `width 900ms cubic-bezier(0.4, 0, 0.2, 1)`,
          position: 'relative',
        }}
      >
        {value > 0 && value < 100 && (
          <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: height / 2 }}>
            <div
              style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.25) 50%, transparent 100%)',
                animation: 'shimmer 2.5s ease infinite',
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Stage segments ── */
function StageSegments({ stages }: { stages: Stage[] }) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex gap-[3px] w-full" style={{ marginTop: 8, marginBottom: 14 }}>
        {stages.map(stage => {
          const progress = getStageProgressWithChecklist(stage);
          const effectiveStatus = progress === 100 ? 'completed' : stage.status;
          const showPartial = effectiveStatus === 'in_progress' && progress > 0 && progress < 100;

          const colorMap: Record<string, string> = {
            completed: '#0f1f3d',
            in_progress: '#e8472a',
            pending: 'hsl(var(--border))',
            blocked: '#ef4444',
          };
          const color = colorMap[effectiveStatus] || 'hsl(var(--border))';

          return (
            <Tooltip key={stage.id}>
              <TooltipTrigger asChild>
                <div
                  className="flex-1 overflow-hidden cursor-default"
                  style={{ height: 5, borderRadius: 3, background: 'hsl(var(--border))' }}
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

/* ── Timeline mini ── */
function TimelineMini({ startDate, deadline, now }: { startDate: string; deadline: string; now: Date }) {
  const start = new Date(startDate);
  const end = new Date(deadline);
  const total = end.getTime() - start.getTime();
  const elapsed = now.getTime() - start.getTime();
  const pct = total > 0 ? Math.min(100, Math.max(0, (elapsed / total) * 100)) : 0;

  return (
    <div className="flex items-center" style={{ marginBottom: 20 }}>
      <span className="text-muted-foreground/60" style={{ fontSize: 11, minWidth: 36 }}>
        {format(start, 'MMM yy', { locale: ptBR })}
      </span>
      <div className="flex-1 relative" style={{ height: 1, margin: '0 12px', background: 'hsl(var(--border))' }}>
        <div
          className="absolute top-1/2 -translate-y-1/2"
          style={{
            left: `${pct}%`,
            marginLeft: -5,
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: '#e8472a',
            border: '2px solid hsl(var(--card))',
            boxShadow: '0 0 0 3px rgba(232,71,42,0.20), 0 0 0 6px rgba(232,71,42,0.08)',
          }}
        />
      </div>
      <span className="text-muted-foreground/60" style={{ fontSize: 11, minWidth: 36, textAlign: 'right' }}>
        {format(end, 'MMM yy', { locale: ptBR })}
      </span>
    </div>
  );
}

/* ── Insight line ── */
function InsightLine({ stages, progress, project }: { stages: Stage[]; progress: number; project: Project }) {
  const insight = getOperationalInsight(stages, progress, project);

  const iconMap: Record<string, React.ReactNode> = {
    positive: <CheckCircle2 style={{ width: 15, height: 15, color: '#10b981' }} />,
    warning: <AlertTriangle style={{ width: 15, height: 15, color: '#f59e0b' }} />,
    neutral: null,
  };
  const colorMap: Record<string, string> = {
    positive: '#10b981',
    warning: '#f59e0b',
    neutral: 'hsl(var(--muted-foreground))',
  };

  return (
    <span className="inline-flex items-center gap-[7px]" style={{ fontSize: 13, fontWeight: 500, color: colorMap[insight.tone] }}>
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

  return (
    <div className="bg-card border border-border overflow-hidden w-full" style={{ borderRadius: 16 }}>
      {/* Header */}
      <div
        className="flex items-start justify-between border-b border-border/50"
        style={{ padding: '24px 28px 20px' }}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <h3 className="truncate text-foreground" style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.3px' }}>
              {project.name}
            </h3>
            <OutlineBadge status={project.status} />
          </div>
          {/* Contextual subtitle */}
          <p className="text-muted-foreground mt-1" style={{ fontSize: 13 }}>
            {project.address || 'Projeto em andamento'}
          </p>
        </div>
        <Link
          to={`/client/projects/${project.id}`}
          className="flex items-center justify-center transition-colors duration-150 bg-accent border border-border hover:bg-accent/80 shrink-0 ml-3"
          style={{ width: 32, height: 32, borderRadius: 8 }}
        >
          <ChevronRight className="text-muted-foreground" style={{ width: 16, height: 16 }} />
        </Link>
      </div>

      {/* Body — progress */}
      <div style={{ padding: '24px 28px' }}>
        <div className="flex items-baseline justify-between" style={{ marginBottom: 12 }}>
          <span className="text-muted-foreground/60" style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Progresso
          </span>
          <span className="text-foreground" style={{ fontSize: 20, fontWeight: 700, fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, monospace', fontVariantNumeric: 'tabular-nums' }}>
            {progress}%
          </span>
        </div>

        {/* Solid coral progress bar — 6px, animated */}
        <AnimatedProgressBar value={progress} height={6} delay={400} />

        <StageSegments stages={stages} />
        <TimelineMini startDate={project.startDate} deadline={project.deadline} now={now} />
      </div>

      {/* Footer */}
      <div
        className="flex items-center justify-between bg-muted/50 border-t border-border/50"
        style={{ padding: '18px 28px' }}
      >
        <InsightLine stages={stages} progress={progress} project={project} />
        <span style={{
          fontSize: 13, fontWeight: 600,
          color: daysLeft < 0 ? '#ef4444' : daysLeft < 30 ? '#f59e0b' : 'hsl(var(--muted-foreground))',
        }}>
          {daysLeft < 0 ? `Atrasado ${Math.abs(daysLeft)}d` : `${daysLeft}d restantes`}
        </span>
      </div>
    </div>
  );
}

/* ── Compact card ── */
const compactCardVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.38, ease: [0.4, 0, 0.2, 1], delay: 0.07 + i * 0.055 },
  }),
};

function CompactProjectCard({ project, now, index }: { project: Project; now: Date; index: number }) {
  const progress = getProjectProgressWithChecklist(project.id);
  const daysLeft = differenceInCalendarDays(new Date(project.deadline), now);

  return (
    <motion.div
      custom={index}
      initial="hidden"
      animate="visible"
      variants={compactCardVariants}
    >
      <Link
        to={`/client/projects/${project.id}`}
        className="group block bg-card border border-border"
        style={{
          borderRadius: 12,
          padding: '16px 20px',
          transition: 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
        onMouseEnter={e => {
          const el = e.currentTarget as HTMLElement;
          el.style.transform = 'translateY(-2px)';
          el.style.boxShadow = '0 4px 14px rgba(0,0,0,0.08)';
          el.style.borderColor = 'hsl(var(--foreground) / 0.15)';
        }}
        onMouseLeave={e => {
          const el = e.currentTarget as HTMLElement;
          el.style.transform = 'translateY(0)';
          el.style.boxShadow = 'none';
          el.style.borderColor = '';
        }}
      >
        <div className="flex items-center justify-between mb-1">
          <h4 className="truncate text-foreground" style={{ fontSize: 14, fontWeight: 600 }}>{project.name}</h4>
          <OutlineBadge status={project.status} />
        </div>
        {/* Contextual subtitle */}
        <p className="text-muted-foreground mb-2.5 truncate" style={{ fontSize: 13 }}>
          {project.address || 'Projeto em andamento'}
        </p>
        <div className="flex items-center gap-3">
          <div className="flex-1 overflow-hidden">
            <AnimatedProgressBar value={progress} height={4} delay={350 + index * 100} />
          </div>
          <span className="text-foreground" style={{ fontSize: 13, fontWeight: 700, fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, monospace', fontVariantNumeric: 'tabular-nums', minWidth: 32, textAlign: 'right' }}>
            {progress}%
          </span>
          <span
            className="shrink-0"
            style={{
              fontSize: 11, fontWeight: 600,
              ...(daysLeft < 0
                ? { background: 'rgba(220,38,38,0.1)', color: '#DC2626', padding: '2px 8px', borderRadius: 10 }
                : daysLeft < 30
                  ? { color: '#f59e0b' }
                  : { color: 'hsl(var(--muted-foreground) / 0.6)' }),
            }}
          >
            {daysLeft < 0 ? `${Math.abs(daysLeft)}d` : `${daysLeft}d`}
          </span>
        </div>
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
