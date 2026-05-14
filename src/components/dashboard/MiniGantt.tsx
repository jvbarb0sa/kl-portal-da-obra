import { memo } from 'react';
import { differenceInDays } from 'date-fns';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface GanttItem {
  id: string;
  name: string;
  startDate: string;
  deadline: string;
  progress: number;
  status: string;
}

function MiniGanttImpl({ items }: { items: GanttItem[] }) {
  if (items.length === 0) return null;

  // Calculate global range
  const allDates = items.flatMap(i => [new Date(i.startDate).getTime(), new Date(i.deadline).getTime()]);
  const globalStart = Math.min(...allDates);
  const globalEnd = Math.max(...allDates);
  const totalSpan = Math.max(globalEnd - globalStart, 1);
  const today = new Date();
  const todayPct = Math.min(100, Math.max(0, ((today.getTime() - globalStart) / totalSpan) * 100));

  return (
    <TooltipProvider>
      <div className="relative">
        {/* Today marker */}
        <div
          className="absolute top-0 bottom-0 w-px bg-primary/40 z-10"
          style={{ left: `${todayPct}%` }}
        >
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-primary" />
        </div>

        <div className="space-y-2.5 pt-3">
          {items.map(item => {
            const start = new Date(item.startDate).getTime();
            const end = new Date(item.deadline).getTime();
            const leftPct = ((start - globalStart) / totalSpan) * 100;
            const widthPct = Math.max(3, ((end - start) / totalSpan) * 100);
            const isOverdue = differenceInDays(new Date(item.deadline), today) < 0;

            const barColor = isOverdue
              ? 'bg-destructive/20 border-destructive/30'
              : item.status === 'risk'
              ? 'bg-destructive/15 border-destructive/25'
              : 'bg-primary/12 border-primary/20';

            const fillColor = isOverdue
              ? 'bg-destructive/60'
              : item.status === 'risk'
              ? 'bg-destructive/50'
              : 'bg-primary/50';

            return (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  <Link
                    to={`/internal/projects/${item.id}`}
                    className="group block relative h-7 hover:scale-y-110 transition-transform origin-center"
                  >
                    {/* Label */}
                    <span className="absolute -top-0.5 text-[10px] font-medium text-muted-foreground group-hover:text-foreground truncate max-w-[120px] transition-colors" style={{ left: `${leftPct}%` }}>
                      {item.name}
                    </span>
                    {/* Bar track */}
                    <div
                      className={cn('absolute bottom-0 h-3 rounded-sm border', barColor)}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    >
                      {/* Progress fill */}
                      <div
                        className={cn('h-full rounded-sm', fillColor)}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-[11px]">
                  <strong>{item.name}</strong> · {item.progress}% · {isOverdue ? 'Atrasado' : `${differenceInDays(new Date(item.deadline), today)}d restantes`}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </div>
    </TooltipProvider>
  );
}

export const MiniGantt = memo(MiniGanttImpl);
