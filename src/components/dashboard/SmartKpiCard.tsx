import { Link } from 'react-router-dom';

interface SmartKpiCardProps {
  label: string;
  value: string;
  interpretation: string;
  interpretationTone?: 'neutral' | 'warning' | 'positive';
  href?: string;
  alert?: boolean;
}

export function SmartKpiCard({
  label,
  value,
  interpretation,
  interpretationTone = 'neutral',
  href,
  alert,
}: SmartKpiCardProps) {
  const toneColor = {
    neutral: 'text-blue-600/70 dark:text-blue-400/70',
    warning: 'text-amber-600 dark:text-amber-400',
    positive: 'text-emerald-600 dark:text-emerald-400',
  }[interpretationTone];

  const content = (
    <div
      className={`panel p-5 min-w-0 transition-all duration-200 ${
        href ? 'hover:border-foreground/20 cursor-pointer' : ''
      } ${alert ? 'border-l-[3px] border-l-amber-400 dark:border-l-amber-500/60' : ''}`}
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground/60 mb-2">
        {label}
      </p>
      <p className="text-[18px] font-semibold text-foreground tracking-tight font-mono-data leading-none truncate" title={value}>
        {value}
      </p>
      <p className={`text-[11px] mt-2 font-medium leading-snug ${toneColor}`}>
        {interpretation}
      </p>
    </div>
  );

  return href ? <Link to={href}>{content}</Link> : content;
}
