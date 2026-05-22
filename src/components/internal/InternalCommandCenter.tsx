import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, CheckCircle2, RadioTower } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

type CommandTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

interface CommandStat {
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

interface CommandLane {
  label: string;
  value: string | number;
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
  eyebrow: string;
  title: string;
  description?: ReactNode;
  score: number;
  scoreLabel: string;
  scoreTone?: Exclude<CommandTone, 'neutral' | 'info'>;
  stats: CommandStat[];
  signals: CommandSignal[];
  lanes?: CommandLane[];
  focus?: CommandSignal;
  actions: CommandAction[];
}

const toneClasses: Record<CommandTone, string> = {
  neutral: 'border-border bg-secondary/50 text-muted-foreground',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-400',
  warning: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-400',
  danger: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400',
  info: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/20 dark:text-blue-400',
};

const toneTextClasses: Record<CommandTone, string> = {
  neutral: 'text-foreground',
  success: 'text-status-success',
  warning: 'text-status-warning',
  danger: 'text-destructive',
  info: 'text-status-info',
};

const scoreToneClasses = {
  success: 'text-status-success',
  warning: 'text-status-warning',
  danger: 'text-destructive',
};

const signalDotClasses: Record<CommandTone, string> = {
  neutral: 'bg-muted-foreground/35',
  success: 'bg-status-success',
  warning: 'bg-status-warning',
  danger: 'bg-destructive',
  info: 'bg-status-info',
};

export function InternalCommandCenter({
  eyebrow,
  title,
  description,
  score,
  scoreLabel,
  scoreTone = 'success',
  stats,
  signals,
  lanes = [],
  focus,
  actions,
}: InternalCommandCenterProps) {
  return (
    <section className="relative overflow-hidden rounded-[8px] border border-border bg-card shadow-card">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 px-4 py-4 sm:px-5 sm:py-5 xl:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="inline-flex h-7 items-center gap-2 rounded-[6px] border border-primary/20 bg-primary/10 px-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-primary">
                <RadioTower className="h-3.5 w-3.5" />
                {eyebrow}
              </div>
              <h1 className="mt-3 text-[24px] font-semibold leading-tight tracking-tight text-foreground sm:text-[28px]">
                {title}
              </h1>
              {description && (
                <div className="mt-1.5 max-w-2xl text-[12.5px] leading-5 text-muted-foreground">
                  {description}
                </div>
              )}
            </div>

            <div className="flex min-w-[156px] items-center justify-between rounded-[8px] border border-border bg-background px-3.5 py-3 sm:block">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{scoreLabel}</p>
              <div className="mt-1 flex items-end gap-1">
                <span className={cn('font-mono-data text-[34px] font-semibold leading-none tracking-tight', scoreToneClasses[scoreTone])}>
                  {score}
                </span>
                <span className="mb-1.5 text-[11px] font-semibold text-muted-foreground">/100</span>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ label, value, detail, icon: Icon, tone = 'neutral' }) => (
              <div key={label} className="rounded-[7px] border border-border bg-background px-3 py-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{label}</p>
                    <p className="mt-1 truncate font-mono-data text-[20px] font-semibold leading-none text-foreground">{value}</p>
                    {detail && <p className="mt-1 truncate text-[11px] text-muted-foreground">{detail}</p>}
                  </div>
                  {Icon && (
                    <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border', toneClasses[tone])}>
                      <Icon className="h-4 w-4" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-3 xl:grid-cols-[minmax(0,1fr)_280px]">
            <div className="rounded-[7px] border border-border bg-background px-3.5 py-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Esteira operacional</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">Pulso consolidado da carteira</p>
                </div>
                <span className={cn('font-mono-data text-[13px] font-semibold', scoreToneClasses[scoreTone])}>{score}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary">
                <div
                  className={cn(
                    'h-full rounded-full',
                    scoreTone === 'success' && 'bg-status-success',
                    scoreTone === 'warning' && 'bg-status-warning',
                    scoreTone === 'danger' && 'bg-destructive',
                  )}
                  style={{ width: `${score}%` }}
                />
              </div>
              {lanes.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {lanes.map((lane) => (
                    <div key={lane.label} className="rounded-[6px] border border-border bg-card px-2.5 py-2">
                      <p className="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{lane.label}</p>
                      <p className={cn('mt-1 font-mono-data text-[16px] font-semibold leading-none', toneTextClasses[lane.tone || 'neutral'])}>
                        {lane.value}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {focus && (
              <Link
                to={focus.href || '/internal/projects'}
                className="group rounded-[7px] border border-primary/25 bg-primary/10 px-3.5 py-3 transition-colors hover:border-primary/40 hover:bg-primary/15"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary">Foco recomendado</p>
                  <ArrowRight className="h-3.5 w-3.5 text-primary transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="mt-2 line-clamp-2 text-[13px] font-semibold leading-5 text-foreground">{focus.label}</p>
                <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-muted-foreground">{focus.context}</p>
              </Link>
            )}
          </div>
        </div>

        <aside className="border-t border-border bg-secondary/35 p-4 lg:border-l lg:border-t-0">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Sinais principais</p>
            <span className="rounded-[6px] border border-border bg-background px-2 py-1 text-[10px] font-semibold tabular-nums text-muted-foreground">
              {signals.length || 'OK'}
            </span>
          </div>

          <div className="space-y-2">
            {signals.length > 0 ? (
              signals.slice(0, 4).map((signal) => {
                const content = (
                  <div className="group rounded-[7px] border border-border bg-background px-3 py-2.5 transition-colors hover:border-foreground/20">
                    <div className="flex items-start gap-2.5">
                      <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', signalDotClasses[signal.tone || 'neutral'])} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-semibold text-foreground">{signal.label}</p>
                        <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">{signal.context}</p>
                      </div>
                      {signal.meta && <span className="text-[10px] font-semibold text-muted-foreground">{signal.meta}</span>}
                      {signal.href && <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/35 transition-transform group-hover:translate-x-0.5 group-hover:text-muted-foreground" />}
                    </div>
                  </div>
                );

                return signal.href ? (
                  <Link key={`${signal.label}-${signal.context}`} to={signal.href}>
                    {content}
                  </Link>
                ) : (
                  <div key={`${signal.label}-${signal.context}`}>{content}</div>
                );
              })
            ) : (
              <div className="flex items-center gap-2.5 rounded-[7px] border border-status-success/20 bg-status-success/10 px-3 py-3">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-status-success" />
                <div>
                  <p className="text-[12px] font-semibold text-foreground">Operação sem bloqueio crítico</p>
                  <p className="text-[10.5px] text-muted-foreground">Nenhum alerta exige resposta imediata.</p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            {actions.map(({ label, description, href, icon: Icon, tone = 'neutral' }) => (
              <Link
                key={href}
                to={href}
                className="group rounded-[7px] border border-border bg-background px-3 py-2.5 transition-colors hover:border-foreground/20"
              >
                <div className="flex items-center gap-2">
                  <div className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border', toneClasses[tone])}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <ArrowRight className="ml-auto h-3.5 w-3.5 text-muted-foreground/30 transition-transform group-hover:translate-x-0.5 group-hover:text-muted-foreground" />
                </div>
                <p className="mt-2 truncate text-[11.5px] font-semibold text-foreground">{label}</p>
                <p className="truncate text-[10px] text-muted-foreground">{description}</p>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
