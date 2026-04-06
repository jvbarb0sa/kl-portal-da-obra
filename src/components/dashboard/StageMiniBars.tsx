import { cn } from '@/lib/utils';
import type { Stage } from '@/types';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface StageMiniBarsProps {
  stages: Stage[];
  className?: string;
}

const statusColors: Record<Stage['status'], string> = {
  completed: 'bg-status-success',
  in_progress: 'bg-primary',
  blocked: 'bg-destructive',
  pending: 'bg-muted-foreground/20',
};

export function StageMiniBars({ stages, className }: StageMiniBarsProps) {
  const sorted = [...stages].sort((a, b) => a.order - b.order);

  if (sorted.length === 0) {
    return (
      <div className={cn('flex items-center gap-0.5', className)}>
        <div className="h-1.5 w-full rounded-full bg-muted-foreground/10" />
      </div>
    );
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className={cn('flex items-center gap-[2px]', className)}>
        {sorted.map((stage) => (
          <Tooltip key={stage.id}>
            <TooltipTrigger asChild>
              <div
                className={cn(
                  'h-[6px] rounded-[1px] flex-1 transition-all duration-300',
                  statusColors[stage.status],
                )}
              />
            </TooltipTrigger>
            <TooltipContent side="top" className="text-[11px]">
              <p className="font-semibold">{stage.name}</p>
              <p className="text-muted-foreground capitalize">{stage.status.replace('_', ' ')}</p>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
