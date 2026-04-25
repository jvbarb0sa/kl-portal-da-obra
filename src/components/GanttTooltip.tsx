import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { format, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const statusLabels: Record<string, string> = {
  completed: 'Concluído',
  in_progress: 'Em Andamento',
  pending: 'Pendente',
  blocked: 'Bloqueado',
  active: 'Ativo',
  cooling: 'Esfriando',
  risk: 'Em Risco',
  lost: 'Perdido',
  paused: 'Pausado',
};

const statusDot: Record<string, string> = {
  completed: 'bg-status-success',
  in_progress: 'bg-primary',
  pending: 'bg-muted',
  blocked: 'bg-status-error',
  active: 'bg-status-success',
  cooling: 'bg-status-cooling',
  risk: 'bg-status-risk',
  lost: 'bg-status-lost',
};

interface GanttTooltipProps {
  children: React.ReactNode;
  name: string;
  startDate: Date;
  endDate: Date;
  status: string;
  progress?: number;
  leader?: string;
}

export function GanttTooltip({ children, name, startDate, endDate, status, progress, leader }: GanttTooltipProps) {
  const plannedDays = differenceInDays(endDate, startDate);
  const today = new Date();

  // Calculate elapsed days and delta
  const isPending = status === 'pending';
  const isCompleted = status === 'completed';
  const referenceDate = isCompleted ? endDate : today;
  const elapsedDays = isPending ? 0 : Math.max(0, differenceInDays(referenceDate, startDate));
  const delta = isPending ? null : plannedDays - elapsedDays;

  return (
    <Tooltip delayDuration={100}>
      <TooltipTrigger asChild>
        {children}
      </TooltipTrigger>
      <TooltipContent
        side="top"
        className="max-w-[280px] space-y-2 p-3 text-xs animate-none data-[state=closed]:animate-none data-[state=closed]:zoom-in-100 data-[state=closed]:fade-out-0 data-[state=delayed-open]:fade-in-0 data-[state=instant-open]:fade-in-0"
      >
        <p className="font-medium text-popover-foreground text-[13px] leading-tight truncate">{name}</p>

        <div className="flex items-center gap-2 text-popover-foreground/60 font-mono-data text-[11px]">
          <span>{format(startDate, 'dd/MM/yyyy', { locale: ptBR })}</span>
          <span className="text-popover-foreground/30">→</span>
          <span>{format(endDate, 'dd/MM/yyyy', { locale: ptBR })}</span>
          <span className="ml-auto text-popover-foreground/40">({plannedDays}d)</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <div className={`h-2 w-2 rounded-full ${statusDot[status] || 'bg-muted-foreground/40'}`} />
            <span className="text-popover-foreground/70">{statusLabels[status] || status}</span>
          </div>
          {progress !== undefined && (
            <span className="font-mono-data font-semibold text-popover-foreground">{progress}%</span>
          )}
        </div>

        {progress !== undefined && (
          <div className="h-1.5 w-full rounded-full bg-muted/30 overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {delta !== null && (
          <div className="flex items-center gap-1.5 font-mono-data text-[11px] pt-0.5 border-t border-border/30">
            <span className="text-popover-foreground/50">⏱ {elapsedDays} de {plannedDays} dias</span>
            <span className="text-popover-foreground/30">·</span>
            {delta > 0 && (
              <span className="text-status-success font-semibold">{delta}d adiantado</span>
            )}
            {delta === 0 && (
              <span className="text-popover-foreground/60 font-semibold">No prazo</span>
            )}
            {delta < 0 && (
              <span className="text-status-error font-semibold">{Math.abs(delta)}d de atraso</span>
            )}
          </div>
        )}

        {leader && (
          <div className="text-[11px] text-popover-foreground/50 pt-0.5 border-t border-border/30">
            Resp: <span className="text-popover-foreground/70">{leader}</span>
          </div>
        )}
      </TooltipContent>
    </Tooltip>
  );
}
