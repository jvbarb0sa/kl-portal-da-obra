import { Link } from 'react-router-dom';
import { StatusBadge } from '@/components/StatusBadge';
import { getProjectStages } from '@/stores/projectStore';
import { getClient } from '@/stores/clientStore';
import { getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { getOperationalInsight } from '@/components/OperationalInsight';
import type { Project } from '@/types';
import { ArrowRight } from '@phosphor-icons/react';

interface ProjectDecisionCardProps {
  project: Project;
}

function getNextAction(project: Project, progress: number, stages: ReturnType<typeof getProjectStages>): string {
  if (stages.length === 0) return 'Definir etapas do projeto';
  if (progress === 0) return 'Iniciar primeira etapa';
  const blocked = stages.find(s => s.status === 'blocked');
  if (blocked) return `Desbloquear etapa: ${blocked.name}`;
  const inProgress = stages.find(s => s.status === 'in_progress');
  if (inProgress) {
    const stageProgress = Math.round(
      (inProgress.checklist?.filter(c => c.completed).length ?? 0) /
      Math.max(inProgress.checklist?.length ?? 1, 1) * 100
    );
    if (stageProgress < 50) return `Avançar: ${inProgress.name}`;
    return `Concluir etapa: ${inProgress.name}`;
  }
  if (progress === 100) return 'Finalizar projeto';
  const next = stages.find(s => s.status === 'pending');
  if (next) return `Iniciar etapa: ${next.name}`;
  return 'Revisar cronograma';
}

export function ProjectDecisionCard({ project }: ProjectDecisionCardProps) {
  const client = getClient(project.clientId);
  const stages = getProjectStages(project.id);
  const progress = getProjectProgressWithChecklist(project.id);
  const insight = getOperationalInsight(stages, progress, project);
  const completedStages = stages.filter(s => s.status === 'completed').length;
  const nextAction = getNextAction(project, progress, stages);

  return (
    <Link
      to={`/internal/projects/${project.id}`}
      className="group block px-5 py-4 hover:bg-accent/40 transition-colors duration-150"
    >
      {/* Header: name + status */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-bold text-foreground truncate leading-tight">
            {project.name}
          </p>
          <p className="text-[11.5px] text-muted-foreground/60 mt-0.5">{client?.company}</p>
        </div>
        <StatusBadge status={project.status} />
      </div>

      {/* Progress */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground/50">
            {stages.length === 0
              ? 'Nenhuma etapa definida'
              : `${completedStages}/${stages.length} etapas`}
          </p>
          {progress > 0 && (
            <span className="text-[11px] font-bold font-mono-data text-foreground">{progress}%</span>
          )}
        </div>
        <div className="h-[5px] bg-foreground/[0.06] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${Math.max(progress, progress > 0 ? 3 : 0)}%`,
              background: progress === 100
                ? 'hsl(var(--status-success))'
                : 'hsl(var(--navy))',
            }}
          />
        </div>
      </div>

      {/* Insight */}
      <p className={`text-[11.5px] font-medium mb-2 ${
        insight.tone === 'warning' ? 'text-amber-600 dark:text-amber-400'
          : insight.tone === 'positive' ? 'text-emerald-600 dark:text-emerald-400'
          : 'text-muted-foreground/70'
      }`}>
        {insight.tone === 'warning' && '⚠ '}
        {insight.tone === 'positive' && '✓ '}
        {insight.text}
      </p>

      {/* Next action */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/40">
        <p className="text-[11px] text-muted-foreground/50 font-medium">
          Próximo passo: <span className="text-foreground/70 font-semibold">{nextAction}</span>
        </p>
        <ArrowRight className="h-3 w-3 text-muted-foreground/30 group-hover:text-foreground/50 transition-all group-hover:translate-x-0.5 shrink-0" />
      </div>
    </Link>
  );
}
