import type { LucideIcon } from 'lucide-react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  ActionList,
  MetricTile,
  OperationalSurface,
  SectionBar,
  type ActionListItem,
  type OperationalTone,
} from '@/components/operational/OperationalPrimitives';
import { cn } from '@/lib/utils';

type CommandTone = OperationalTone;

interface CommandMetric {
  label: string;
  value: string | number;
  detail?: string;
  icon?: LucideIcon;
  tone?: CommandTone;
}

interface CommandSignal {
  label: string;
  context: string;
  href?: string;
  meta?: string;
  tone?: CommandTone;
}

interface CommandAction {
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
  tone?: CommandTone;
}

interface InternalCommandCenterProps {
  score: number;
  scoreLabel: string;
  scoreTone?: Exclude<CommandTone, 'neutral' | 'info'>;
  metrics?: CommandMetric[];
  stats?: CommandMetric[];
  signals: CommandSignal[];
  primaryFocus?: CommandSignal;
  focus?: CommandSignal;
  actions: CommandAction[];
}

const scoreToneClasses = {
  success: 'text-status-success',
  warning: 'text-status-warning',
  danger: 'text-destructive',
};

const scoreFillClasses = {
  success: 'bg-status-success',
  warning: 'bg-status-warning',
  danger: 'bg-destructive',
};

export function InternalCommandCenter({
  score,
  scoreLabel,
  scoreTone = 'success',
  metrics,
  stats,
  signals,
  primaryFocus,
  focus,
  actions,
}: InternalCommandCenterProps) {
  const visibleMetrics = metrics ?? stats ?? [];
  const visibleFocus = primaryFocus ?? focus;
  const signalItems: ActionListItem[] = signals.slice(0, 4).map((signal) => ({
    label: signal.label,
    context: signal.context,
    href: signal.href,
    meta: signal.meta,
    tone: signal.tone,
  }));

  return (
    <OperationalSurface>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 p-4 sm:p-5">
          <div className="grid gap-3 xl:grid-cols-[180px_minmax(0,1fr)]">
            <div className="rounded-[6px] border border-border bg-background px-4 py-3.5">
              <p className="text-[11px] font-medium text-muted-foreground">{scoreLabel}</p>
              <div className="mt-2 flex items-end gap-1.5">
                <span className={cn('font-mono-data text-[38px] font-semibold leading-none tracking-tight', scoreToneClasses[scoreTone])}>
                  {score}
                </span>
                <span className="mb-1.5 text-[11px] font-semibold text-muted-foreground">/100</span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className={cn('h-full rounded-full', scoreFillClasses[scoreTone])} style={{ width: `${score}%` }} />
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
              {visibleMetrics.map(({ label, value, detail, icon: Icon, tone = 'neutral' }) => (
                <MetricTile
                  key={label}
                  label={label}
                  value={value}
                  detail={detail}
                  icon={Icon ? <Icon /> : undefined}
                  tone={tone}
                  density="compact"
                />
              ))}
            </div>
          </div>

          {visibleFocus && (
            <Link
              to={visibleFocus.href || '/internal/projects'}
              className="group mt-3 flex items-center justify-between gap-4 rounded-[6px] border border-border bg-background px-4 py-3 transition-colors hover:border-foreground/20 hover:bg-accent/35"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-muted-foreground">Foco recomendado</p>
                <p className="mt-1 truncate text-[13px] font-semibold text-foreground">{visibleFocus.label}</p>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{visibleFocus.context}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-muted-foreground" />
            </Link>
          )}

          <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {actions.map(({ label, description, href, icon: Icon, tone = 'neutral' }) => (
              <Link
                key={href}
                to={href}
                className="group rounded-[6px] border border-border bg-background px-3 py-2.5 transition-colors hover:border-foreground/20 hover:bg-accent/35"
              >
                <div className="flex items-center gap-2">
                  <Icon className={cn('h-3.5 w-3.5', tone === 'success' && 'text-status-success', tone === 'warning' && 'text-status-warning', tone === 'danger' && 'text-destructive', tone === 'info' && 'text-status-info')} />
                  <ArrowRight className="ml-auto h-3.5 w-3.5 text-muted-foreground/30 transition-transform group-hover:translate-x-0.5 group-hover:text-muted-foreground" />
                </div>
                <p className="mt-2 line-clamp-1 text-[11.5px] font-semibold text-foreground">{label}</p>
                <p className="line-clamp-1 text-[10.5px] text-muted-foreground">{description}</p>
              </Link>
            ))}
          </div>
        </div>

        <aside className="border-t border-border bg-muted/25 lg:border-l lg:border-t-0">
          <SectionBar
            title="Sinais principais"
            meta={signals.length > 0 ? `${signals.length} em aberto` : 'operação estável'}
          />
          <div className="space-y-3 p-4">
            <ActionList
              items={signalItems}
              emptyLabel="Operação sem bloqueio crítico"
              emptyContext="Nenhum alerta exige resposta imediata."
            />
          </div>
        </aside>
      </div>
    </OperationalSurface>
  );
}
