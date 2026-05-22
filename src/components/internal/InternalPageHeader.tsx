import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface HeaderStat {
  label: string;
  value: string | number;
  tone?: 'neutral' | 'success' | 'warning' | 'danger';
}

interface InternalPageHeaderProps {
  title: string;
  eyebrow?: string;
  description?: ReactNode;
  stats?: HeaderStat[];
  actions?: ReactNode;
  className?: string;
}

const statToneClasses = {
  neutral: 'border-border bg-card text-muted-foreground',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-400',
  warning: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-400',
  danger: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400',
};

export function InternalPageHeader({
  title,
  eyebrow,
  description,
  stats = [],
  actions,
  className,
}: InternalPageHeaderProps) {
  return (
    <div className={cn('flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{eyebrow}</p>
        )}
        <h1 className="text-[20px] font-semibold tracking-tight text-foreground">{title}</h1>
        {description && <div className="mt-1 text-[12px] text-muted-foreground">{description}</div>}
        {stats.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {stats.map((stat) => (
              <span
                key={`${stat.label}-${stat.value}`}
                className={cn(
                  'inline-flex h-7 items-center gap-1.5 rounded-[6px] border px-2.5 text-[11px] font-medium',
                  statToneClasses[stat.tone || 'neutral'],
                )}
              >
                <span className="font-mono-data font-semibold text-foreground">{stat.value}</span>
                <span>{stat.label}</span>
              </span>
            ))}
          </div>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
