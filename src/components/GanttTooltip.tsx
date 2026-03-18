import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { format } from 'date-fns';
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

interface GanttTooltipProps {
  children: React.ReactNode;
  name: string;
  startDate: Date;
  endDate: Date;
  status: string;
  progress?: number;
}

export function GanttTooltip({ children, name, startDate, endDate, status, progress }: GanttTooltipProps) {
  return (
    <Tooltip delayDuration={150}>
      <TooltipTrigger asChild>
        {children}
      </TooltipTrigger>
      <TooltipContent
        side="top"
        className="max-w-[220px] space-y-1.5 text-xs"
      >
        <p className="font-medium text-tooltip-foreground truncate">{name}</p>
        <div className="flex items-center justify-between gap-3 text-tooltip-foreground/70">
          <span>{format(startDate, 'dd/MM/yy', { locale: ptBR })}</span>
          <span>→</span>
          <span>{format(endDate, 'dd/MM/yy', { locale: ptBR })}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-tooltip-foreground/70">{statusLabels[status] || status}</span>
          {progress !== undefined && (
            <span className="font-mono-data font-semibold text-tooltip-foreground">{progress}%</span>
          )}
        </div>
        {progress !== undefined && (
          <div className="h-1.5 w-full rounded-full bg-muted/30 overflow-hidden">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </TooltipContent>
    </Tooltip>
  );
}
