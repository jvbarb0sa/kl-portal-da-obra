import { cn } from '@/lib/utils';

interface DashboardKpiStripProps {
  activeCount: number;
  avgProgress: number;
  nearestDeadline?: { name: string; daysLeft: number };
  pendingApprovals: number;
}

function KpiItem({ label, value, tone = 'neutral' }: { label: string; value: string; tone?: 'neutral' | 'warning' | 'positive' | 'destructive' }) {
  const valueColor = {
    neutral: 'text-foreground',
    warning: 'text-status-warning',
    positive: 'text-status-success',
    destructive: 'text-destructive',
  }[tone];

  return (
    <div className="panel px-4 py-3.5 min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground/50 mb-1">
        {label}
      </p>
      <p className={cn('text-xl font-bold font-mono-data tracking-tight leading-none truncate', valueColor)} title={value}>
        {value}
      </p>
    </div>
  );
}

export function DashboardKpiStrip({ activeCount, avgProgress, nearestDeadline, pendingApprovals }: DashboardKpiStripProps) {
  const deadlineValue = nearestDeadline
    ? nearestDeadline.daysLeft < 0
      ? `${Math.abs(nearestDeadline.daysLeft)}d atraso`
      : `${nearestDeadline.daysLeft}d`
    : '—';

  const deadlineTone = nearestDeadline
    ? nearestDeadline.daysLeft < 0
      ? 'destructive' as const
      : nearestDeadline.daysLeft < 30
        ? 'warning' as const
        : 'neutral' as const
    : 'neutral' as const;

  const progressTone = avgProgress >= 70
    ? 'positive' as const
    : avgProgress >= 30
      ? 'neutral' as const
      : 'warning' as const;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <KpiItem label="Obras ativas" value={String(activeCount)} />
      <KpiItem label="Progresso médio" value={`${avgProgress}%`} tone={progressTone} />
      <KpiItem label="Próximo prazo" value={deadlineValue} tone={deadlineTone} />
      <KpiItem label="Aprovações" value={pendingApprovals > 0 ? String(pendingApprovals) : '0'} tone={pendingApprovals > 0 ? 'warning' : 'positive'} />
    </div>
  );
}
