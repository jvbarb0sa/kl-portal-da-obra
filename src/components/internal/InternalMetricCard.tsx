import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type MetricTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

interface InternalMetricCardProps {
  label: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  tone?: MetricTone;
  className?: string;
}

const toneClasses: Record<MetricTone, string> = {
  neutral: 'border-border bg-secondary/45 text-muted-foreground',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-400',
  warning: 'border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-400',
  danger: 'border-red-200 bg-red-50 text-red-600 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400',
  info: 'border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-900/50 dark:bg-blue-950/20 dark:text-blue-400',
};

export function InternalMetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = 'neutral',
  className,
}: InternalMetricCardProps) {
  return (
    <div className={cn('panel px-4 py-3.5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{label}</p>
          <p className="mt-1 truncate text-[20px] font-semibold tabular-nums text-foreground">{value}</p>
          {detail && <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{detail}</p>}
        </div>
        <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border', toneClasses[tone])}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}
