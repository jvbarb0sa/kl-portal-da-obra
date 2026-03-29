import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { getProjectStages } from '@/stores/projectStore';
import type { Project } from '@/types';
import { cn } from '@/lib/utils';
import { ChevronDown, BarChart3, CheckCircle2, Circle } from 'lucide-react';

interface ProjectProgressChartProps {
  projects: Project[];
}

function getProgressColor(progress: number): string {
  if (progress >= 75) return 'bg-emerald-500';
  if (progress >= 40) return 'bg-primary';
  if (progress > 0) return 'bg-amber-500';
  return 'bg-muted-foreground/20';
}

function getProgressLabel(progress: number): string {
  if (progress >= 75) return 'Avançado';
  if (progress >= 40) return 'Em andamento';
  if (progress > 0) return 'Início';
  return 'Não iniciado';
}

const statusLabel: Record<string, string> = {
  completed: 'Concluída',
  in_progress: 'Em andamento',
  pending: 'Pendente',
  blocked: 'Bloqueada',
};

export function ProjectProgressChart({ projects }: ProjectProgressChartProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const data = projects
    .filter(p => p.status === 'active' || p.status === 'risk')
    .map(p => ({
      id: p.id,
      name: p.name,
      progress: getProjectProgressWithChecklist(p.id),
      status: p.status,
    }))
    .sort((a, b) => b.progress - a.progress)
    .slice(0, 8);

  if (data.length === 0) return null;

  return (
    <div className="panel overflow-hidden">
      <div className="px-5 py-3.5 border-b border-border flex items-center gap-2.5">
        <BarChart3 className="h-3.5 w-3.5 text-foreground/40" />
        <h2 className="text-[14px] font-semibold text-foreground">Progresso por Projeto</h2>
      </div>
      <div className="px-5 py-4 space-y-1">
        {data.map((item) => {
          const isExpanded = expandedId === item.id;
          const stages = getProjectStages(item.id);
          const completed = stages.filter(s => s.status === 'completed').length;
          const total = stages.length;

          return (
            <div key={item.id}>
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
                className="w-full text-left py-2 group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0 max-w-[60%]">
                    <ChevronDown
                      className={cn(
                        'h-3 w-3 text-muted-foreground/40 shrink-0 transition-transform duration-200',
                        isExpanded && 'rotate-180'
                      )}
                    />
                    <span className="text-[12px] font-medium text-foreground truncate group-hover:text-primary transition-colors">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {total > 0 && (
                      <span className="text-[10px] text-muted-foreground/40 font-mono-data">
                        {completed}/{total} etapas
                      </span>
                    )}
                    <span className="text-[10px] text-muted-foreground/50">
                      {getProgressLabel(item.progress)}
                    </span>
                    <span className="text-[12px] font-semibold font-mono-data tabular-nums text-foreground min-w-[32px] text-right">
                      {item.progress}%
                    </span>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-muted/40 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${getProgressColor(item.progress)} ${
                      item.status === 'risk' ? 'opacity-80' : ''
                    }`}
                    style={{ width: `${Math.max(item.progress, 1)}%` }}
                  />
                </div>
                {item.status === 'risk' && (
                  <p className="text-[10px] text-destructive/70 mt-1 font-medium">Em risco</p>
                )}
              </button>

              {/* Expanded stage detail */}
              {isExpanded && stages.length > 0 && (
                <div className="ml-4.5 pl-3 border-l-2 border-border/40 pb-2 mb-1 space-y-1.5">
                  {stages.map((stage) => {
                    const isDone = stage.status === 'completed';
                    return (
                      <Link
                        key={stage.id}
                        to={`/internal/projects/${item.id}`}
                        className="flex items-center gap-2.5 py-1 group/stage"
                      >
                        {isDone ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        ) : (
                          <Circle className="h-3.5 w-3.5 text-muted-foreground/30 shrink-0" />
                        )}
                        <span
                          className={cn(
                            'text-[11.5px] truncate flex-1',
                            isDone
                              ? 'text-muted-foreground/50 line-through'
                              : 'text-foreground/80 group-hover/stage:text-primary'
                          )}
                        >
                          {stage.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground/40 shrink-0">
                          {statusLabel[stage.status] || stage.status}
                        </span>
                        <span className="text-[10px] font-mono-data tabular-nums text-muted-foreground/40 shrink-0 min-w-[28px] text-right">
                          {stage.progress}%
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
              {isExpanded && stages.length === 0 && (
                <p className="ml-4.5 pl-3 text-[11px] text-muted-foreground/40 pb-2">
                  Nenhuma etapa definida
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
