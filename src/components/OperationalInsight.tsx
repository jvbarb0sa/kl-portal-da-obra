import { differenceInCalendarDays } from 'date-fns';
import { cn } from '@/lib/utils';
import type { Project, Stage } from '@/types';

export type InsightTone = 'positive' | 'neutral' | 'warning';

export interface InsightResult {
  text: string;
  tone: InsightTone;
}

/**
 * Derives the operational insight for a project based on stages, progress, and deadlines.
 * This is the core logic — use OperationalInsight component to render it.
 */
export function getOperationalInsight(
  stages: Stage[],
  progress: number,
  project: Project
): InsightResult {
  const now = new Date();
  const deadline = new Date(project.deadline);
  const daysLeft = differenceInCalendarDays(deadline, now);

  const blockedStages = stages.filter(s => s.status === 'blocked');
  if (blockedStages.length > 0) {
    return {
      text: `${blockedStages.length} ${blockedStages.length === 1 ? 'etapa bloqueada' : 'etapas bloqueadas'}`,
      tone: 'warning',
    };
  }

  if (daysLeft < 0) {
    return { text: `Prazo ultrapassado — ${Math.abs(daysLeft)} dias de atraso`, tone: 'warning' };
  }

  if (daysLeft < 30 && progress < 70) {
    return { text: 'Prazo próximo — progresso abaixo do esperado', tone: 'warning' };
  }

  if (project.status === 'risk') {
    return { text: 'Obra requer atenção', tone: 'warning' };
  }

  if (project.status === 'paused') {
    return { text: 'Obra temporariamente pausada', tone: 'neutral' };
  }

  if (progress === 0) {
    return { text: 'Aguardando início das atividades', tone: 'neutral' };
  }

  if (progress === 100) {
    return { text: 'Todas as etapas concluídas', tone: 'positive' };
  }

  return { text: 'Tudo dentro do planejado', tone: 'positive' };
}

const toneStyles: Record<InsightTone, string> = {
  positive: 'text-status-success',
  neutral: 'text-muted-foreground',
  warning: 'text-status-warning',
};

const toneIcons: Record<InsightTone, string> = {
  positive: '✓',
  neutral: '',
  warning: '⚠',
};

interface OperationalInsightProps {
  /** Pass insight directly, or use stages/progress/project for auto-derivation */
  insight?: InsightResult;
  stages?: Stage[];
  progress?: number;
  project?: Project;
  className?: string;
}

/**
 * Renders the operational insight line — the "situation signal" of a project.
 * Can receive a pre-computed insight or derive it from project data.
 */
export function OperationalInsight({ insight: insightProp, stages, progress, project, className }: OperationalInsightProps) {
  const insight = insightProp ?? (stages && project
    ? getOperationalInsight(stages, progress ?? 0, project)
    : { text: '', tone: 'neutral' as InsightTone });

  if (!insight.text) return null;

  const icon = toneIcons[insight.tone];

  return (
    <p className={cn('text-[12px] font-medium', toneStyles[insight.tone], className)}>
      {icon && <span className="mr-1">{icon}</span>}
      {insight.text}
    </p>
  );
}
