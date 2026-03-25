import { Link } from 'react-router-dom';
import { differenceInCalendarDays } from 'date-fns';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getProjectStages } from '@/stores/projectStore';
import { getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { OperationalInsight } from '@/components/OperationalInsight';
import { StageProgress } from '@/components/StageProgress';
import { StatusBadge } from '@/components/StatusBadge';
import type { Project } from '@/types';

interface DashboardProjectSpotlightProps {
  project: Project;
  otherProjects: Project[];
  now: Date;
}

function TimelineMini({ startDate, deadline, now }: { startDate: string; deadline: string; now: Date }) {
  const start = new Date(startDate);
  const end = new Date(deadline);
  const total = end.getTime() - start.getTime();
  const elapsed = now.getTime() - start.getTime();
  const pct = total > 0 ? Math.min(100, Math.max(0, (elapsed / total) * 100)) : 0;

  return (
    <div className="flex items-center gap-2 text-[10px] text-muted-foreground/60">
      <span className="font-medium">{format(start, 'MMM yy', { locale: ptBR })}</span>
      <div className="flex-1 relative h-[3px] bg-muted rounded-full overflow-hidden">
        <div className="absolute inset-y-0 left-0 rounded-full gradient-primary" style={{ width: `${pct}%` }} />
        {/* Today marker */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full border-2 border-primary bg-card"
          style={{ left: `${pct}%`, marginLeft: '-4px' }}
        />
      </div>
      <span className="font-medium">{format(end, 'MMM yy', { locale: ptBR })}</span>
    </div>
  );
}

function SpotlightCard({ project, now }: { project: Project; now: Date }) {
  const stages = getProjectStages(project.id);
  const progress = getProjectProgressWithChecklist(project.id);
  const currentStage = stages.find(s => s.id === project.currentStageId);
  const daysLeft = differenceInCalendarDays(new Date(project.deadline), now);

  return (
    <Link to={`/client/projects/${project.id}`} className="group panel p-5 md:p-6 block hover:border-primary/20 transition-[border-color,box-shadow] duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className="min-w-0 flex-1 mr-3">
          <h3 className="text-[16px] font-bold text-foreground tracking-tight group-hover:text-primary transition-colors truncate">
            {project.name}
          </h3>
          {currentStage && (
            <p className="text-[11px] text-muted-foreground/60 mt-0.5">
              Etapa atual: <span className="text-foreground/70 font-medium">{currentStage.name}</span>
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <StatusBadge status={project.status} />
          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/25 group-hover:text-primary transition-colors" />
        </div>
      </div>

      {/* Progress bar — 7px with gradient */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] uppercase tracking-[0.06em] font-semibold text-muted-foreground/50">Progresso</span>
          <span className="text-[13px] font-bold font-mono-data text-foreground tabular-nums">{progress}%</span>
        </div>
        <div className="w-full h-[7px] rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full gradient-primary transition-all duration-700 relative overflow-hidden"
            style={{ width: `${progress}%` }}
          >
            {progress > 0 && progress < 100 && (
              <div
                className="absolute inset-0 animate-[shimmer_2.5s_ease-in-out_infinite]"
                style={{
                  background: 'linear-gradient(90deg, transparent 0%, hsla(0,0%,100%,0.25) 50%, transparent 100%)',
                  backgroundSize: '200% 100%',
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Stage segments */}
      <StageProgress stages={stages} currentStageId={project.currentStageId} compact className="mb-4" />

      {/* Timeline mini */}
      <TimelineMini startDate={project.startDate} deadline={project.deadline} now={now} />

      {/* Insight + deadline */}
      <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-border/50">
        <OperationalInsight stages={stages} progress={progress} project={project} />
        <span className={cn(
          'text-[11px] font-mono-data font-semibold tabular-nums shrink-0',
          daysLeft < 0 ? 'text-destructive' : daysLeft < 30 ? 'text-status-warning' : 'text-muted-foreground/50'
        )}>
          {daysLeft < 0 ? `${Math.abs(daysLeft)}d atraso` : `${daysLeft}d restantes`}
        </span>
      </div>
    </Link>
  );
}

function CompactProjectCard({ project, now }: { project: Project; now: Date }) {
  const progress = getProjectProgressWithChecklist(project.id);
  const daysLeft = differenceInCalendarDays(new Date(project.deadline), now);

  return (
    <Link to={`/client/projects/${project.id}`} className="group panel p-4 block hover:border-primary/20 transition-[border-color,box-shadow] duration-200">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-[13px] font-semibold text-foreground truncate group-hover:text-primary transition-colors">
          {project.name}
        </h4>
        <StatusBadge status={project.status} />
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 h-[4px] rounded-full bg-muted overflow-hidden">
          <div className="h-full rounded-full gradient-primary" style={{ width: `${progress}%` }} />
        </div>
        <span className="text-[11px] font-mono-data font-semibold text-foreground tabular-nums">{progress}%</span>
        <span className={cn(
          'text-[10px] font-mono-data tabular-nums shrink-0',
          daysLeft < 0 ? 'text-destructive' : daysLeft < 30 ? 'text-status-warning' : 'text-muted-foreground/50'
        )}>
          {daysLeft < 0 ? `${Math.abs(daysLeft)}d` : `${daysLeft}d`}
        </span>
      </div>
    </Link>
  );
}

export function DashboardProjectSpotlight({ project, otherProjects, now }: DashboardProjectSpotlightProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[13px] font-bold uppercase tracking-[0.06em] text-muted-foreground/50">
          {otherProjects.length > 0 ? 'Obra em destaque' : 'Sua obra'}
        </h2>
        {otherProjects.length > 0 && (
          <Link to="/client/projects" className="text-[11px] text-primary font-semibold hover:underline flex items-center gap-1">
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
