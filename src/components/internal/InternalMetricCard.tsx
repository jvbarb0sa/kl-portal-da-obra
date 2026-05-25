import type { LucideIcon } from 'lucide-react';
import { MetricTile } from '@/components/operational/OperationalPrimitives';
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

export function InternalMetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = 'neutral',
  className,
}: InternalMetricCardProps) {
  return (
    <MetricTile
      label={label}
      value={value}
      detail={detail}
      icon={<Icon />}
      tone={tone}
      className={cn('bg-card', className)}
    />
  );
}
