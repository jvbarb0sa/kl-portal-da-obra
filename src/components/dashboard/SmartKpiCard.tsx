import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useCountUp } from '@/hooks/useCountUp';
import { MetricTile } from '@/components/operational/OperationalPrimitives';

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
  /** @deprecated removido — não usar dados fabricados */
  sparkData?: number[];
  /** @deprecated removido — não usar dados fabricados */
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
}: SmartKpiCardProps) {
  const animated = useCountUp(rawValue ?? 0, 900);
  const isCurrency = prefix === 'R$ ';
  const displayValue = rawValue !== undefined
    ? `${prefix}${isCurrency ? animated.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : animated.toLocaleString('pt-BR')}${suffix}`
    : value;
  const tone = alert ? 'warning' : interpretationTone === 'positive' ? 'success' : interpretationTone === 'warning' ? 'warning' : 'neutral';

  const content = (
    <MetricTile
      label={label}
      value={displayValue}
      detail={interpretation}
      icon={icon}
      tone={tone}
      className={cn(alert && 'border-status-warning/35 bg-status-warning/5')}
    />
  );

  return href ? <Link to={href}>{content}</Link> : content;
}
