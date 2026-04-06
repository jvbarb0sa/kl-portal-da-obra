import { useCountUp } from '@/hooks/useCountUp';
import { cn } from '@/lib/utils';

interface RadialGaugeProps {
  value: number; // 0-100
  size?: number;
  strokeWidth?: number;
  className?: string;
  label?: string;
  tone?: 'default' | 'warning' | 'danger';
}

export function RadialGauge({
  value,
  size = 80,
  strokeWidth = 6,
  className,
  label,
  tone = 'default',
}: RadialGaugeProps) {
  const animatedValue = useCountUp(Math.min(value, 100), 1000);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedValue / 100) * circumference;

  const strokeColor = tone === 'danger'
    ? 'hsl(var(--destructive))'
    : tone === 'warning'
    ? 'hsl(var(--status-warning))'
    : 'hsl(var(--primary))';

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.25,0.46,0.45,0.94)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-bold tabular-nums text-foreground leading-none">
          {animatedValue}%
        </span>
        {label && (
          <span className="text-[8px] font-semibold uppercase tracking-wider text-muted-foreground mt-0.5">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
