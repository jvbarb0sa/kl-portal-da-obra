import { Link } from 'react-router-dom';
import { differenceInCalendarDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getProjectStages } from '@/stores/projectStore';
import { getProjectProgressWithChecklist, getStageProgressWithChecklist } from '@/stores/checklistStore';
import { getOperationalInsight } from '@/components/OperationalInsight';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { Project, Stage } from '@/types';
import { ArrowRight, ChevronRight, CheckCircle2, AlertTriangle } from 'lucide-react';

interface DashboardProjectSpotlightProps {
  project: Project;
  otherProjects: Project[];
  now: Date;
}

/* ── Status badge ── */
const statusMap: Record<string, { label: string; border: string; text: string; bg: string }> = {
  active:    { label: 'Em andamento', border: '#10b981', text: '#10b981', bg: '#f0fdf4' },
  cooling:   { label: 'Aguardando',   border: '#f59e0b', text: '#92400e', bg: '#fffbeb' },
  risk:      { label: 'Atenção',      border: '#ef4444', text: '#ef4444', bg: '#fef2f2' },
  completed: { label: 'Concluído',    border: '#10b981', text: '#10b981', bg: '#f0fdf4' },
  paused:    { label: 'Pausado',      border: '#a0aec0', text: '#718096', bg: '#f9fafb' },
  lost:      { label: 'Cancelado',    border: '#ef4444', text: '#ef4444', bg: '#fef2f2' },
};

function OutlineBadge({ status }: { status: string }) {
  const s = statusMap[status] || statusMap.active;
  return (
    <span
      className="inline-flex items-center shrink-0"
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
            pending: '#e8ecf1',
            blocked: '#ef4444',
          };
          const color = colorMap[effectiveStatus] || '#e8ecf1';

          return (
            <Tooltip key={stage.id}>
              <TooltipTrigger asChild>
                <div
                  className="flex-1 overflow-hidden cursor-default"
                  style={{ height: 5, borderRadius: 3, background: '#e2e8f0' }}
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
              <TooltipContent side="top" style={{ background: '#0d1829', color: '#fff', borderRadius: 6, padding: '4px 10px', fontSize: 11, fontWeight: 500 }}>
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
      <span style={{ fontSize: 11, color: '#a0aec0', minWidth: 36 }}>
        {format(start, 'MMM yy', { locale: ptBR })}
      </span>
      <div className="flex-1 relative" style={{ height: 1, margin: '0 12px', background: '#e2e8f0' }}>
        {/* Today dot */}
        <div
          className="absolute top-1/2 -translate-y-1/2"
          style={{
            left: `${pct}%`,
            marginLeft: -5,
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: '#e8472a',
            border: '2px solid #ffffff',
            boxShadow: '0 0 0 3px rgba(232,71,42,0.20), 0 0 0 6px rgba(232,71,42,0.08)',
          }}
        />
      </div>
      <span style={{ fontSize: 11, color: '#a0aec0', minWidth: 36, textAlign: 'right' }}>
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
    warning: '#92400e',
    neutral: '#718096',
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
    <div
      className="bg-white overflow-hidden w-full"
      style={{ border: '1px solid #e2e8f0', borderRadius: 16 }}
    >
      {/* Top gradient stripe */}
      <div
        className="h-[1.5px]"
        style={{ background: 'linear-gradient(90deg, #0f1f3d 0%, #e8472a 100%)' }}
      />
      {/* Header */}
      <div
        className="flex items-center justify-between"
        style={{ padding: '24px 28px 20px', borderBottom: '1px solid #f1f5f9' }}
      >
        <h3 className="truncate min-w-0" style={{ fontSize: 20, fontWeight: 700, color: '#0d1829', letterSpacing: '-0.3px' }}>
          {project.name}
        </h3>
        <div className="flex items-center gap-2.5 shrink-0">
          <OutlineBadge status={project.status} />
          <Link
            to={`/client/projects/${project.id}`}
            className="flex items-center justify-center transition-colors duration-150"
            style={{ width: 32, height: 32, borderRadius: 8, background: '#f4f6f9', border: '1px solid #e2e8f0' }}
            onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.background = '#e2e8f0'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.background = '#f4f6f9'; }}
          >
            <ChevronRight style={{ width: 16, height: 16, color: '#718096' }} />
          </Link>
        </div>
      </div>

      {/* Body — progress */}
      <div style={{ padding: '24px 28px' }}>
        <div className="flex items-baseline justify-between" style={{ marginBottom: 12 }}>
          <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color: '#a0aec0', letterSpacing: '0.07em' }}>
            Progresso
          </span>
          <span style={{ fontSize: 20, fontWeight: 700, color: '#0d1829', fontVariantNumeric: 'tabular-nums' }}>
            {progress}%
          </span>
        </div>

        {/* SINGLE progress bar */}
        <div style={{ width: '100%', height: 10, background: '#f1f5f9', borderRadius: 5, overflow: 'hidden', marginBottom: 0 }}>
          <div
            style={{
              height: '100%',
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #0f1f3d 0%, #e8472a 100%)',
              borderRadius: 5,
              transition: 'width 700ms cubic-bezier(0.4, 0, 0.2, 1)',
              position: 'relative',
            }}
          >
            {/* Shimmer */}
            {progress > 0 && progress < 100 && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  overflow: 'hidden',
                  borderRadius: 5,
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.25) 50%, transparent 100%)',
                    animation: 'shimmer 2.5s ease infinite',
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Stage segments */}
        <StageSegments stages={stages} />

        {/* Timeline */}
        <TimelineMini startDate={project.startDate} deadline={project.deadline} now={now} />
      </div>

      {/* Footer */}
      <div
        className="flex items-center justify-between"
        style={{ padding: '18px 28px', background: '#f9fafb', borderTop: '1px solid #f1f5f9' }}
      >
        <InsightLine stages={stages} progress={progress} project={project} />
        <span style={{
          fontSize: 13, fontWeight: 600,
          color: daysLeft < 0 ? '#ef4444' : daysLeft < 30 ? '#f59e0b' : '#718096',
        }}>
          {daysLeft < 0 ? `Atrasado ${Math.abs(daysLeft)}d` : `${daysLeft}d restantes`}
        </span>
      </div>
    </div>
  );
}

/* ── Compact card ── */
function CompactProjectCard({ project, now }: { project: Project; now: Date }) {
  const progress = getProjectProgressWithChecklist(project.id);
  const daysLeft = differenceInCalendarDays(new Date(project.deadline), now);

  return (
    <Link
      to={`/client/projects/${project.id}`}
      className="group block bg-white transition-all duration-200"
      style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: '16px 20px' }}
      onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 2px 12px rgba(0,0,0,0.04)'; (e.currentTarget as HTMLAnchorElement).style.borderColor = '#cbd5e1'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.boxShadow = 'none'; (e.currentTarget as HTMLAnchorElement).style.borderColor = '#e2e8f0'; }}
    >
      <div className="flex items-center justify-between mb-2.5">
        <h4 className="truncate" style={{ fontSize: 14, fontWeight: 600, color: '#0d1829' }}>{project.name}</h4>
        <OutlineBadge status={project.status} />
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 overflow-hidden" style={{ height: 5, borderRadius: 3, background: '#f1f5f9' }}>
          <div
            className="h-full transition-all duration-500"
            style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #0f1f3d 0%, #e8472a 100%)', borderRadius: 3 }}
          />
        </div>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#0d1829', fontVariantNumeric: 'tabular-nums', minWidth: 32, textAlign: 'right' }}>
          {progress}%
        </span>
        <span
          className="shrink-0"
          style={{
            fontSize: 11, fontWeight: 600,
            ...(daysLeft < 0
              ? { background: '#fef2f2', color: '#ef4444', padding: '2px 8px', borderRadius: 10 }
              : daysLeft < 30
                ? { color: '#f59e0b' }
                : { color: '#a0aec0' }),
          }}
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
    <div className="space-y-3 w-full">
      <div className="flex items-center justify-between w-full">
        <h2 style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color: '#a0aec0', letterSpacing: '0.07em' }}>
          {otherProjects.length > 0 ? 'Obra em destaque' : 'Sua obra'}
        </h2>
        {otherProjects.length > 0 && (
          <Link
            to="/client/projects"
            className="flex items-center gap-1 transition-colors duration-150"
            style={{ fontSize: 12, fontWeight: 600, color: '#e8472a' }}
          >
            Ver todas <ArrowRight style={{ width: 12, height: 12 }} />
          </Link>
        )}
      </div>

      <SpotlightCard project={project} now={now} />

      {otherProjects.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
          {otherProjects.map(p => (
            <CompactProjectCard key={p.id} project={p} now={now} />
          ))}
        </div>
      )}
    </div>
  );
}
