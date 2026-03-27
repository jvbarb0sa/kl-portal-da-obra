import { cn } from '@/lib/utils';
import { Building2, TrendingUp, Calendar, ClipboardCheck } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface DashboardKpiStripProps {
  activeCount: number;
  avgProgress: number;
  nearestDeadline?: { name: string; daysLeft: number };
  pendingApprovals: number;
}

interface KpiCardProps {
  label: string;
  value: string;
  subtitle?: string;
  tone?: 'neutral' | 'warning' | 'positive' | 'destructive';
  icon: React.ReactNode;
  iconBg: string;
  progressValue?: number;
  progressColor?: string;
}

function KpiCard({ label, value, subtitle, tone = 'neutral', icon, iconBg, progressValue, progressColor }: KpiCardProps) {
  const valueColor = {
    neutral: 'text-foreground',
    warning: 'text-status-warning',
    positive: 'text-status-success',
    destructive: 'text-destructive',
  }[tone];

  return (
    <div className="surface-support px-5 py-4 min-w-0 flex items-start gap-3.5 hover:border-border hover:shadow-sm transition-all duration-200">
      <div className={cn('flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center mt-0.5', iconBg)}>
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 mb-1">{label}</p>
        <p className={cn('text-2xl font-bold font-mono-data tracking-tight leading-none truncate', valueColor)} title={value}>
          {value}
        </p>
        {progressValue !== undefined && (
          <Progress
            value={progressValue}
            className={cn('h-1 mt-2 bg-secondary/50', progressColor)}
          />
        )}
        {subtitle && (
          <p className="text-[11px] text-muted-foreground/50 mt-1.5 truncate">{subtitle}</p>
        )}
      </div>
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
    ? nearestDeadline.daysLeft < 0 ? 'destructive' as const
      : nearestDeadline.daysLeft < 30 ? 'warning' as const
      : 'neutral' as const
    : 'neutral' as const;

  const progressTone = avgProgress >= 70 ? 'positive' as const
    : avgProgress >= 30 ? 'neutral' as const
    : 'warning' as const;

  const progressBarColor = {
    positive: '[&>div]:bg-status-success',
    neutral: '[&>div]:bg-primary',
    warning: '[&>div]:bg-status-warning',
  }[progressTone];

  const deadlineIconBg = {
    neutral: 'bg-muted',
    warning: 'bg-status-warning/10',
    destructive: 'bg-destructive/10',
  }[deadlineTone];

  const deadlineIconColor = {
    neutral: 'text-muted-foreground',
    warning: 'text-status-warning',
    destructive: 'text-destructive',
  }[deadlineTone];

  const approvalIconBg = pendingApprovals > 0 ? 'bg-status-warning/10' : 'bg-status-success/10';
  const approvalIconColor = pendingApprovals > 0 ? 'text-status-warning' : 'text-status-success';

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <KpiCard
        label="Obras ativas"
        value={String(activeCount)}
        icon={<Building2 size={18} className="text-foreground/70" />}
        iconBg="bg-foreground/5"
      />
      <KpiCard
        label="Progresso médio"
        value={`${avgProgress}%`}
        tone={progressTone}
        subtitle="média geral"
        icon={<TrendingUp size={18} className={cn({
          'text-status-success': progressTone === 'positive',
          'text-primary': progressTone === 'neutral',
          'text-status-warning': progressTone === 'warning',
        })} />}
        iconBg={cn({
          'bg-status-success/10': progressTone === 'positive',
          'bg-primary/10': progressTone === 'neutral',
          'bg-status-warning/10': progressTone === 'warning',
        })}
        progressValue={avgProgress}
        progressColor={progressBarColor}
      />
      <KpiCard
        label="Próximo prazo"
        value={deadlineValue}
        tone={deadlineTone}
        subtitle={nearestDeadline?.name}
        icon={<Calendar size={18} className={deadlineIconColor} />}
        iconBg={deadlineIconBg}
      />
      <KpiCard
        label="Aprovações"
        value={pendingApprovals > 0 ? String(pendingApprovals) : '0'}
        tone={pendingApprovals > 0 ? 'warning' : 'positive'}
        subtitle={pendingApprovals > 0 ? 'pendentes' : 'em dia'}
        icon={<ClipboardCheck size={18} className={approvalIconColor} />}
        iconBg={approvalIconBg}
      />
    </div>
  );
}
