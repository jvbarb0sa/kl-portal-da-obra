import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type PageControlTone = 'neutral' | 'success' | 'warning' | 'danger' | 'muted';

export interface PageControlStat {
  label: string;
  value: string | number;
  tone?: PageControlTone;
}

interface PageControlsProps {
  stats?: PageControlStat[];
  actions?: ReactNode;
  className?: string;
}

const statToneClasses: Record<PageControlTone, string> = {
  neutral: 'border-border bg-card text-muted-foreground',
  muted: 'border-border bg-muted/45 text-muted-foreground',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-400',
  warning: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-400',
  danger: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400',
};

export function PageControls({ stats = [], actions, className }: PageControlsProps) {
  if (stats.length === 0 && !actions) return null;

  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between', className)}>
      {stats.length > 0 ? (
        <div className="flex min-w-0 flex-wrap gap-1.5">
          {stats.map((stat) => (
            <span
              key={`${stat.label}-${stat.value}`}
              className={cn(
                'inline-flex h-8 items-center gap-1.5 rounded-[6px] border px-2.5 text-[11px] font-medium',
                statToneClasses[stat.tone || 'neutral'],
              )}
            >
              <span className="font-mono-data font-semibold text-foreground">{stat.value}</span>
              <span>{stat.label}</span>
            </span>
          ))}
        </div>
      ) : (
        <div className="hidden sm:block" />
      )}

      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">{actions}</div>}
    </div>
  );
}
