import { getChecklistItemState, useChecklistStore } from '@/stores/checklistStore';
import { CheckCircle2, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Stage } from '@/types';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface ClientStageChecklistProps {
  stages: Stage[];
}

export function ClientStageChecklist({ stages }: ClientStageChecklistProps) {
  useChecklistStore();
  const stagesWithChecklist = stages.filter(s => s.checklist && s.checklist.length > 0);

  if (stagesWithChecklist.length === 0) return null;

  return (
    <div className="space-y-2">
      {stagesWithChecklist.map(stage => (
        <StageChecklistBlock key={stage.id} stage={stage} />
      ))}
    </div>
  );
}

function StageChecklistBlock({ stage }: { stage: Stage }) {
  const [open, setOpen] = useState(stage.status === 'in_progress');
  const items = stage.checklist || [];
  const completed = items.filter(i => getChecklistItemState(i.id, i.completed)).length;
  const total = items.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-muted/40 hover:bg-muted/60 transition-colors text-left">
        <div className="flex items-center gap-3 min-w-0">
          <div className={cn(
            'h-2 w-2 rounded-full shrink-0',
            stage.status === 'completed' ? 'bg-status-success' :
            stage.status === 'in_progress' ? 'bg-primary' :
            stage.status === 'blocked' ? 'bg-destructive' : 'bg-muted-foreground/30'
          )} />
          <span className="text-[13px] font-medium text-foreground truncate">{stage.name}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-mono-data text-muted-foreground">{completed}/{total}</span>
          <div className="h-1.5 w-12 rounded-full bg-border overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <ChevronDown className={cn('h-3.5 w-3.5 text-muted-foreground transition-transform', open && 'rotate-180')} />
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="pl-4 pr-2 py-2 space-y-1">
          {items.map(item => {
            const checked = getChecklistItemState(item.id, item.completed);
            return (
              <div key={item.id} className="flex items-center gap-2.5 py-1">
                {checked ? (
                  <CheckCircle2 className="h-4 w-4 text-status-success shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                )}
                <span className={cn(
                  'text-[12px]',
                  checked ? 'text-muted-foreground line-through' : 'text-foreground'
                )}>
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
