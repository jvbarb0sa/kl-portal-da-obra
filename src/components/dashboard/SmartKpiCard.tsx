import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Sparkline } from './Sparkline';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useCountUp } from '@/hooks/useCountUp';

interface SmartKpiCardProps {
  label: string;
  value: string;
  rawValue?: number;
  prefix?: string;
  suffix?: string;
  interpretation: string;
  interpretationTone?: 'neutral' | 'warning' | 'positive';
  href?: string;
  alert?: boolean;
  icon?: React.ReactNode;
  sparkData?: number[];
  delta?: { value: string; direction: 'up' | 'down' | 'flat' };
}

export function SmartKpiCard({
  label,
  value,
  rawValue,
  prefix = '',
  suffix = '',
  interpretation,
  interpretationTone = 'neutral',
  href,
  alert,
  icon,
  sparkData,
  delta,
}: SmartKpiCardProps) {
  const animated = useCountUp(rawValue ?? 0, 900);
  const isCurrency = prefix === 'R$ ';
  const displayValue = rawValue !== undefined
    ? `${prefix}${isCurrency ? animated.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : animated.toLocaleString('pt-BR')}${suffix}`
    : value;
  const toneStyles = {
    neutral: {
      text: 'text-muted-foreground',
      dot: 'bg-muted-foreground/40',
    },
    warning: {
      text: 'text-amber-600 dark:text-amber-400',
      dot: 'bg-amber-500',
    },
    positive: {
      text: 'text-emerald-600 dark:text-emerald-400',
      dot: 'bg-emerald-500',
    },
  }[interpretationTone];

  const deltaConfig = delta ? {
    up: { icon: TrendingUp, color: 'text-emerald-600 dark:text-emerald-400' },
    down: { icon: TrendingDown, color: 'text-destructive' },
    flat: { icon: Minus, color: 'text-muted-foreground' },
  }[delta.direction] : null;

  const DeltaIcon = deltaConfig?.icon;

  const content = (
    <div
      className={cn(
        'group/kpi relative overflow-hidden rounded-[6px] border border-border bg-card p-5 min-w-0',
        'shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)]',
        'transition-all duration-200',
 href && 'cursor-pointer hover:border-foreground/15 hover:border-border/80 hover:bg-muted/40',
        alert && 'border-l-[3px] border-l-amber-400 dark:border-l-amber-500/60',
      )}
    >
      {/* Subtle top accent line */}
      <div
        className={cn(
          'absolute top-0 left-0 right-0 h-[2px] opacity-0 transition-opacity duration-200',
          href && 'group-hover/kpi:opacity-100',
        )}
        style={{ background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary) / 0.3))' }}
      />

      <div className="flex items-start justify-between gap-3 mb-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground/55">
          {label}
        </p>
        {icon && (
          <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center shrink-0 [&>svg]:h-4 [&>svg]:w-4 text-muted-foreground/50">
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[22px] font-bold text-foreground tracking-tight font-mono-data leading-none truncate" title={value}>
            {displayValue}
          </p>
          {delta && DeltaIcon && (
            <div className={cn('flex items-center gap-1 mt-1.5', deltaConfig?.color)}>
              <DeltaIcon className="h-3 w-3" />
              <span className="text-[10px] font-semibold">{delta.value} esta semana</span>
            </div>
          )}
        </div>
        {sparkData && sparkData.length >= 2 && (
          <Sparkline
            data={sparkData}
            width={56}
            height={22}
            color={interpretationTone === 'warning' ? 'hsl(var(--status-warning))' : interpretationTone === 'positive' ? 'hsl(var(--status-success))' : 'hsl(var(--primary))'}
          />
        )}
      </div>

      <div className="flex items-center gap-1.5 mt-3">
        <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', toneStyles.dot)} />
        <p className={cn('text-[11px] font-medium leading-snug', toneStyles.text)}>
          {interpretation}
        </p>
      </div>
    </div>
  );

  return href ? <Link to={href}>{content}</Link> : content;
}
