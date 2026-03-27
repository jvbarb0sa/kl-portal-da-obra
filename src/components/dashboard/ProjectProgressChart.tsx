import { BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getProjectProgressWithChecklist } from '@/stores/checklistStore';
import type { Project } from '@/types';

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

export function ProjectProgressChart({ projects }: ProjectProgressChartProps) {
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
        <h2 className="text-[14px] font-bold text-foreground">Progresso por Projeto</h2>
      </div>
      <div className="px-5 py-4 space-y-3">
        {data.map((item) => (
          <Link
            key={item.id}
            to={`/internal/projects/${item.id}`}
            className="block group"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[12px] font-medium text-foreground truncate max-w-[60%] group-hover:text-primary transition-colors">
                {item.name}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground/50">
                  {getProgressLabel(item.progress)}
                </span>
                <span className="text-[12px] font-bold font-mono-data tabular-nums text-foreground min-w-[32px] text-right">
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
          </Link>
        ))}
      </div>
    </div>
  );
}
