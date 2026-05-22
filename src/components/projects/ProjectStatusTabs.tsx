import { AlertTriangle, CheckCircle2, CirclePause, Layers3, TimerReset } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Project } from '@/types';

export type StatusFilter = 'all' | 'active' | 'risk' | 'paused' | 'completed';

interface Props {
  projects: Project[];
  value: StatusFilter;
  onChange: (v: StatusFilter) => void;
}

const tabs: { key: StatusFilter; label: string; icon: typeof Layers3 }[] = [
  { key: 'all', label: 'Todos', icon: Layers3 },
  { key: 'active', label: 'Em andamento', icon: TimerReset },
  { key: 'risk', label: 'Atenção', icon: AlertTriangle },
  { key: 'paused', label: 'Pausados', icon: CirclePause },
  { key: 'completed', label: 'Concluídos', icon: CheckCircle2 },
];

export function ProjectStatusTabs({ projects, value, onChange }: Props) {
  const counts: Record<StatusFilter, number> = {
    all: projects.length,
    active: projects.filter(p => p.status === 'active' || p.status === 'cooling').length,
    risk: projects.filter(p => p.status === 'risk').length,
    paused: projects.filter(p => p.status === 'paused').length,
    completed: projects.filter(p => p.status === 'completed').length,
  };

  return (
    <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
      {tabs.map(t => {
        const isActive = value === t.key;
        const count = counts[t.key];
        if (t.key !== 'all' && count === 0) return null;
        const Icon = t.icon;
        return (
          <button
            key={t.key}
            onClick={() => onChange(t.key)}
            className={cn(
              'flex h-[32px] items-center gap-1.5 rounded-[6px] px-2.5 text-[12px] whitespace-nowrap transition-colors',
              isActive
                ? 'bg-foreground text-background font-medium'
                : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground font-normal'
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {t.label}
            <span className={`tabular-nums text-[10.5px] font-mono-data ${
              isActive ? 'text-background/70' : 'text-muted-foreground/60'
            }`}>
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
