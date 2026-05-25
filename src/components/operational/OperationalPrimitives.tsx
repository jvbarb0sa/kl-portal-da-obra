import type { ReactNode } from 'react';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export type OperationalTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

const toneText: Record<OperationalTone, string> = {
  neutral: 'text-foreground',
  success: 'text-status-success',
  warning: 'text-status-warning',
  danger: 'text-destructive',
  info: 'text-status-info',
};

const toneDot: Record<OperationalTone, string> = {
  neutral: 'bg-muted-foreground/35',
  success: 'bg-status-success',
  warning: 'bg-status-warning',
  danger: 'bg-destructive',
  info: 'bg-status-info',
};

const toneBox: Record<OperationalTone, string> = {
  neutral: 'border-border bg-muted/45 text-muted-foreground',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-400',
  warning: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-400',
  danger: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400',
  info: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/20 dark:text-blue-400',
};

interface OperationalSurfaceProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md';
}

export function OperationalSurface({ children, className, padding = 'none' }: OperationalSurfaceProps) {
  return (
    <section
      className={cn(
        'overflow-hidden rounded-[6px] border border-border bg-card shadow-card',
        padding === 'sm' && 'p-4',
        padding === 'md' && 'p-5',
        className,
      )}
    >
      {children}
    </section>
  );
}

interface SectionBarProps {
  title: string;
  icon?: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function SectionBar({ title, icon, meta, action, className }: SectionBarProps) {
  return (
    <div className={cn('flex min-h-12 items-center justify-between gap-3 border-b border-border px-4 py-3', className)}>
      <div className="flex min-w-0 items-center gap-2.5">
        {icon && (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-border bg-muted/45 text-muted-foreground [&>svg]:h-3.5 [&>svg]:w-3.5">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h2 className="truncate text-[13px] font-semibold leading-5 text-foreground">{title}</h2>
          {meta && <div className="mt-0.5 text-[11px] leading-4 text-muted-foreground">{meta}</div>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

interface MetricTileProps {
  label: string;
  value: string | number;
  detail?: ReactNode;
  icon?: ReactNode;
  tone?: OperationalTone;
  href?: string;
  className?: string;
  density?: 'compact' | 'normal';
}

export function MetricTile({
  label,
  value,
  detail,
  icon,
  tone = 'neutral',
  href,
  className,
  density = 'normal',
}: MetricTileProps) {
  const content = (
    <div
      className={cn(
        'group h-full rounded-[6px] border border-border bg-background transition-colors hover:border-foreground/20',
        density === 'compact' ? 'px-3 py-2.5' : 'px-4 py-3.5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="line-clamp-2 text-[11px] font-medium leading-4 text-muted-foreground">{label}</p>
          <p className={cn('mt-1 truncate font-mono-data font-semibold leading-none text-foreground', density === 'compact' ? 'text-[18px]' : 'text-[22px]')}>
            {value}
          </p>
        </div>
        {icon && (
          <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border [&>svg]:h-4 [&>svg]:w-4', toneBox[tone])}>
            {icon}
          </span>
        )}
      </div>
      {detail && (
        <div className="mt-2 flex min-w-0 items-center gap-1.5">
          <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', toneDot[tone])} />
          <p className={cn('line-clamp-2 text-[11px] font-medium leading-4', tone === 'neutral' ? 'text-muted-foreground' : toneText[tone])}>
            {detail}
          </p>
        </div>
      )}
    </div>
  );

  return href ? <Link to={href}>{content}</Link> : content;
}

export interface ActionListItem {
  label: string;
  context?: ReactNode;
  href?: string;
  meta?: ReactNode;
  tone?: OperationalTone;
  icon?: ReactNode;
}

interface ActionListProps {
  items: ActionListItem[];
  emptyLabel?: string;
  emptyContext?: string;
  className?: string;
}

export function ActionList({ items, emptyLabel = 'Nenhuma ação pendente', emptyContext, className }: ActionListProps) {
  if (items.length === 0) {
    return (
      <div className={cn('flex items-center gap-2.5 rounded-[6px] border border-border bg-background px-3 py-3', className)}>
        <CheckCircle2 className="h-4 w-4 shrink-0 text-status-success" />
        <div className="min-w-0">
          <p className="text-[12px] font-semibold text-foreground">{emptyLabel}</p>
          {emptyContext && <p className="mt-0.5 text-[11px] text-muted-foreground">{emptyContext}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('divide-y divide-border overflow-hidden rounded-[6px] border border-border bg-background', className)}>
      {items.map((item) => {
        const row = (
          <div className="group flex items-center gap-3 px-3.5 py-3 transition-colors hover:bg-accent/45">
            {item.icon ? (
              <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border [&>svg]:h-3.5 [&>svg]:w-3.5', toneBox[item.tone || 'neutral'])}>
                {item.icon}
              </span>
            ) : (
              <span className={cn('h-2 w-2 shrink-0 rounded-full', toneDot[item.tone || 'neutral'])} />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-semibold leading-5 text-foreground">{item.label}</p>
              {item.context && <p className="mt-0.5 truncate text-[11px] leading-4 text-muted-foreground">{item.context}</p>}
            </div>
            {item.meta && <span className="shrink-0 text-[10.5px] font-semibold text-muted-foreground">{item.meta}</span>}
            {item.href && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/35 transition-transform group-hover:translate-x-0.5 group-hover:text-muted-foreground" />}
          </div>
        );

        return item.href ? (
          <Link key={`${item.label}-${item.href}`} to={item.href}>
            {row}
          </Link>
        ) : (
          <div key={`${item.label}-${item.context || ''}`}>{row}</div>
        );
      })}
    </div>
  );
}
