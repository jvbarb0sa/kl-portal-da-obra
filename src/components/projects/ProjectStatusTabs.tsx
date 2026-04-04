import type { Project } from '@/types';

export type StatusFilter = 'all' | 'active' | 'risk' | 'paused' | 'completed';

interface Props {
  projects: Project[];
  value: StatusFilter;
  onChange: (v: StatusFilter) => void;
}

const tabs: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'active', label: 'Em andamento' },
  { key: 'risk', label: 'Atenção' },
  { key: 'paused', label: 'Pausados' },
  { key: 'completed', label: 'Concluídos' },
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
    <div className="flex items-center gap-1 overflow-x-auto scrollbar-none -mx-1 px-1">
      {tabs.map(t => {
        const isActive = value === t.key;
        const count = counts[t.key];
        if (t.key !== 'all' && count === 0) return null;
        return (
          <button
            key={t.key}
            onClick={() => onChange(t.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[12px] font-medium whitespace-nowrap transition-all ${
              isActive
                ? 'bg-foreground text-background shadow-sm'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground'
            }`}
          >
            {t.label}
            <span className={`tabular-nums text-[10px] ${
              isActive ? 'opacity-70' : 'opacity-50'
            }`}>
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
