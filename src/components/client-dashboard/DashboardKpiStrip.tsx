import { cn } from '@/lib/utils';

interface DashboardKpiStripProps {
  activeCount: number;
  avgProgress: number;
  nearestDeadline?: { name: string; daysLeft: number };
  pendingApprovals: number;
}

export function DashboardKpiStrip({ activeCount, avgProgress, nearestDeadline, pendingApprovals }: DashboardKpiStripProps) {
  const deadlineValue = nearestDeadline
    ? nearestDeadline.daysLeft < 0
      ? `${Math.abs(nearestDeadline.daysLeft)}d atraso`
      : `${nearestDeadline.daysLeft}d`
    : '—';

  const deadlineTone = nearestDeadline
    ? nearestDeadline.daysLeft < 0 ? 'destructive' as const
      : nearestDeadline.daysLeft < 30 ? 'warning' as const
      : 'neutral' as const
    : 'neutral' as const;

  const progressTone = avgProgress >= 70 ? 'positive' as const
    : avgProgress >= 30 ? 'neutral' as const
    : 'warning' as const;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border/50 surface-support overflow-hidden">
      {/* Obras ativas */}
      <div className="bg-card px-5 py-4">
        <p className="section-label mb-2">Obras ativas</p>
        <p className="text-[28px] font-bold font-mono-data tracking-tight leading-none text-foreground">
          {activeCount}
        </p>
      </div>

      {/* Progresso médio */}
      <div className="bg-card px-5 py-4">
        <p className="section-label mb-2">Progresso médio</p>
        <div className="flex items-baseline gap-1.5">
          <p className={cn(
            'text-[28px] font-bold font-mono-data tracking-tight leading-none',
            progressTone === 'positive' && 'text-status-success',
            progressTone === 'warning' && 'text-status-warning',
            progressTone === 'neutral' && 'text-foreground',
          )}>
            {avgProgress}%
          </p>
        </div>
        <div className="mt-2.5 h-[3px] rounded-full bg-border/60 overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-700 ease-out',
              progressTone === 'positive' && 'bg-status-success',
              progressTone === 'warning' && 'bg-status-warning',
              progressTone === 'neutral' && 'bg-foreground/40',
            )}
            style={{ width: `${Math.min(avgProgress, 100)}%` }}
          />
        </div>
        <p className="text-[10px] text-muted-foreground/40 mt-1.5 font-medium">média geral</p>
      </div>

      {/* Próximo prazo */}
      <div className="bg-card px-5 py-4">
        <p className="section-label mb-2">Próximo prazo</p>
        <p className={cn(
          'text-[28px] font-bold font-mono-data tracking-tight leading-none',
          deadlineTone === 'destructive' && 'text-destructive',
          deadlineTone === 'warning' && 'text-status-warning',
          deadlineTone === 'neutral' && 'text-foreground',
        )}>
          {deadlineValue}
        </p>
        {nearestDeadline?.name && (
          <p className="text-[10px] text-muted-foreground/40 mt-1.5 font-medium truncate">{nearestDeadline.name}</p>
        )}
      </div>

      {/* Aprovações */}
      <div className="bg-card px-5 py-4">
        <p className="section-label mb-2">Aprovações</p>
        <p className={cn(
          'text-[28px] font-bold font-mono-data tracking-tight leading-none',
          pendingApprovals > 0 ? 'text-status-warning' : 'text-status-success',
        )}>
          {pendingApprovals}
        </p>
        <p className="text-[10px] text-muted-foreground/40 mt-1.5 font-medium">
          {pendingApprovals > 0 ? 'pendentes' : 'em dia'}
        </p>
      </div>
    </div>
  );
}
