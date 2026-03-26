import { Link } from 'react-router-dom';
import { differenceInCalendarDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getProjectStages } from '@/stores/projectStore';
import { getProjectProgressWithChecklist, getStageProgressWithChecklist } from '@/stores/checklistStore';
import { getOperationalInsight } from '@/components/OperationalInsight';
import type { Project, Stage } from '@/types';

interface DashboardProjectSpotlightProps {
  project: Project;
  otherProjects: Project[];
  now: Date;
}

/* ── Status badge (inline, outline style matching reference) ── */
const statusMap: Record<string, { label: string; border: string; text: string }> = {
  active:    { label: 'Em andamento', border: '#bbf7d0', text: '#16a34a' },
  cooling:   { label: 'Aguardando',   border: '#fde68a', text: '#d97706' },
  risk:      { label: 'Atenção',      border: '#fecaca', text: '#dc2626' },
  completed: { label: 'Concluído',    border: '#bbf7d0', text: '#16a34a' },
  paused:    { label: 'Pausado',      border: '#e2e8f0', text: '#718096' },
  lost:      { label: 'Cancelado',    border: '#fecaca', text: '#dc2626' },
};

function OutlineBadge({ status }: { status: string }) {
  const s = statusMap[status] || statusMap.active;
  return (
    <span
      className="inline-flex items-center shrink-0"
      style={{
        border: `1.5px solid ${s.border}`,
        color: s.text,
        borderRadius: 20,
        padding: '3px 12px',
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: '-0.01em',
        lineHeight: '16px',
      }}
    >
      {s.label}
    </span>
  );
}

/* ── Stage bar (colored segments) ── */
const stageColor: Record<string, string> = {
  completed: '#10b981',
  in_progress: '#3b82f6',
  pending: '#e2e8f0',
  blocked: '#ef4444',
};

function StageSegments({ stages }: { stages: Stage[] }) {
  return (
    <div className="flex gap-[3px]">
      {stages.map(stage => {
        const progress = getStageProgressWithChecklist(stage);
        const effectiveStatus = progress === 100 ? 'completed' : stage.status;
        const color = stageColor[effectiveStatus] || '#e2e8f0';
        const showPartial = effectiveStatus === 'in_progress' && progress > 0 && progress < 100;

        return (
          <div
            key={stage.id}
            className="flex-1 rounded-full overflow-hidden"
            style={{ height: 6, background: '#f1f5f9' }}
          >
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: showPartial ? `${progress}%` : effectiveStatus === 'pending' ? '0%' : '100%',
                background: color,
              }}
            />
          </div>
        );
      })}
    </div>
  );
}

/* ── Timeline mini bar ── */
function TimelineMini({ startDate, deadline, now }: { startDate: string; deadline: string; now: Date }) {
  const start = new Date(startDate);
  const end = new Date(deadline);
  const total = end.getTime() - start.getTime();
  const elapsed = now.getTime() - start.getTime();
  const pct = total > 0 ? Math.min(100, Math.max(0, (elapsed / total) * 100)) : 0;

  return (
    <div className="flex items-center gap-2.5">
      <span style={{ fontSize: 11, fontWeight: 500, color: '#a0aec0', minWidth: 36 }}>
        {format(start, 'MMM yy', { locale: ptBR })}
      </span>
      <div className="flex-1 relative" style={{ height: 4 }}>
        <div className="absolute inset-0 rounded-full" style={{ background: '#f1f5f9' }} />
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${pct}%`, background: '#ef4444' }}
        />
        {/* Today dot */}
        <div
          className="absolute top-1/2 -translate-y-1/2"
          style={{
            left: `${pct}%`,
            marginLeft: -4,
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: '#ef4444',
            border: '2px solid #ffffff',
            boxShadow: '0 0 0 1px #fecaca',
          }}
        />
      </div>
      <span style={{ fontSize: 11, fontWeight: 500, color: '#a0aec0', minWidth: 36, textAlign: 'right' }}>
        {format(end, 'MMM yy', { locale: ptBR })}
      </span>
    </div>
  );
}

/* ── Insight line ── */
const toneConfig: Record<string, { color: string; icon: string }> = {
  positive: { color: '#10b981', icon: '✓' },
  warning:  { color: '#f59e0b', icon: '⚠' },
  neutral:  { color: '#a0aec0', icon: '' },
};

function InsightLine({ stages, progress, project }: { stages: Stage[]; progress: number; project: Project }) {
  const insight = getOperationalInsight(stages, progress, project);
  const tone = toneConfig[insight.tone] || toneConfig.neutral;

  return (
    <span className="inline-flex items-center gap-1" style={{ fontSize: 13, fontWeight: 600, color: tone.color }}>
      {tone.icon && <span>{tone.icon}</span>}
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
    <Link
      to={`/client/projects/${project.id}`}
      className="group block transition-all duration-200"
      style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 16,
        padding: '24px 28px',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = '#cbd5e1';
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.06)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = '#e2e8f0';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Header: name + badge + arrow */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <h3
          className="truncate"
          style={{ fontSize: 18, fontWeight: 700, color: '#0d1829', letterSpacing: '-0.3px' }}
        >
          {project.name}
        </h3>
        <div className="flex items-center gap-2.5 shrink-0">
          <OutlineBadge status={project.status} />
          <ArrowRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
            style={{ color: '#a0aec0' }}
          />
        </div>
      </div>

      {/* Progress section */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span style={{ fontSize: 10, fontWeight: 700, color: '#a0aec0', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Progresso
          </span>
          <span style={{ fontSize: 22, fontWeight: 800, color: '#0d1829', letterSpacing: '-0.5px', lineHeight: 1 }}>
            {progress}%
          </span>
        </div>

        {/* Main progress bar */}
        <div style={{ height: 8, borderRadius: 4, background: '#fee2e2', overflow: 'hidden', marginBottom: 6 }}>
          <div
            className="relative overflow-hidden"
            style={{
              height: '100%',
              borderRadius: 4,
              background: '#e8472a',
              width: `${progress}%`,
              transition: 'width 0.7s ease',
            }}
          >
            {progress > 0 && progress < 100 && (
              <div
                className="absolute inset-0 animate-[shimmer_2.5s_ease-in-out_infinite]"
                style={{
                  background: 'linear-gradient(90deg, transparent 0%, hsla(0,0%,100%,0.3) 50%, transparent 100%)',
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

      {/* Footer: insight + days */}
      <div
        className="flex items-center justify-between gap-3 pt-4"
        style={{ borderTop: '1px solid #f1f5f9' }}
      >
        <InsightLine stages={stages} progress={progress} project={project} />
        <span
          className="shrink-0"
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: daysLeft < 0 ? '#ef4444' : daysLeft < 30 ? '#f59e0b' : '#a0aec0',
            letterSpacing: '-0.01em',
          }}
        >
          {daysLeft < 0 ? `${Math.abs(daysLeft)}d atraso` : `${daysLeft}d restantes`}
        </span>
      </div>
    </Link>
  );
}

/* ── Compact card for secondary projects ── */
function CompactProjectCard({ project, now }: { project: Project; now: Date }) {
  const progress = getProjectProgressWithChecklist(project.id);
  const daysLeft = differenceInCalendarDays(new Date(project.deadline), now);

  return (
    <Link
      to={`/client/projects/${project.id}`}
      className="group block transition-all duration-200"
      style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        padding: '16px 20px',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = '#cbd5e1';
        e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.04)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = '#e2e8f0';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div className="flex items-center justify-between mb-2.5">
        <h4 className="truncate" style={{ fontSize: 14, fontWeight: 600, color: '#0d1829' }}>
          {project.name}
        </h4>
        <OutlineBadge status={project.status} />
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 overflow-hidden" style={{ height: 5, borderRadius: 3, background: '#f1f5f9' }}>
          <div
            style={{ height: '100%', borderRadius: 3, background: '#e8472a', width: `${progress}%`, transition: 'width 0.5s ease' }}
          />
        </div>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#0d1829', minWidth: 32, textAlign: 'right' }}>
          {progress}%
        </span>
        <span
          className="shrink-0"
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: daysLeft < 0 ? '#ef4444' : daysLeft < 30 ? '#f59e0b' : '#a0aec0',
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
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 style={{
          fontSize: 13,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          color: '#a0aec0',
        }}>
          {otherProjects.length > 0 ? 'Obra em destaque' : 'Sua obra'}
        </h2>
        {otherProjects.length > 0 && (
          <Link
            to="/client/projects"
            className="flex items-center gap-1 transition-colors duration-150"
            style={{ fontSize: 12, fontWeight: 600, color: '#e8472a' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#d03d22')}
            onMouseLeave={e => (e.currentTarget.style.color = '#e8472a')}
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
