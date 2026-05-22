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
    <div className={cn('relative overflow-hidden rounded-[8px] border border-border bg-card px-4 py-4 shadow-card sm:px-5', className)}>
      <div className="absolute inset-y-0 left-0 w-1 bg-primary" aria-hidden />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {eyebrow && (
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{eyebrow}</p>
          )}
          <h1 className="text-[22px] font-semibold leading-tight tracking-tight text-foreground">{title}</h1>
          {description && <div className="mt-1.5 max-w-3xl text-[12.5px] leading-5 text-muted-foreground">{description}</div>}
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
    </div>
  );
}
