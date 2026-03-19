import type { Stage } from '@/types';
import { cn } from '@/lib/utils';
import { useChecklistStore, getStageProgressWithChecklist } from '@/stores/checklistStore';

interface StageProgressProps {
  stages: Stage[];
  currentStageId: string;
  className?: string;
}

const stageStatusColor: Record<string, string> = {
  completed: 'bg-status-active',
  in_progress: 'bg-primary',
  pending: 'bg-muted',
  blocked: 'bg-status-risk',
};

export function StageProgress({ stages, currentStageId, className }: StageProgressProps) {
  useChecklistStore(); // subscribe to checklist changes

  return (
    <div className={cn('space-y-3', className)}>
      {/* Bar */}
      <div className="flex gap-1">
        {stages.map((stage) => {
          const progress = getStageProgressWithChecklist(stage);
          const effectiveStatus = progress === 100 ? 'completed' : stage.status;
          const showGradient = effectiveStatus === 'in_progress' && progress > 0 && progress < 100;
          return (
            <div key={stage.id} className="flex-1 flex flex-col gap-1.5">
              <div
                className={cn(
                  'h-1.5 rounded-full transition-all duration-500',
                  stageStatusColor[effectiveStatus]
                )}
                style={showGradient ? { 
                  background: `linear-gradient(90deg, hsl(var(--primary)) ${progress}%, hsl(var(--muted)) ${progress}%)`
                } : undefined}
              />
            </div>
          );
        })}
      </div>
      {/* Labels */}
      <div className="flex gap-1">
        {stages.map((stage) => (
          <div key={stage.id} className="flex-1 min-w-0">
            <p className={cn(
              'text-xs truncate',
              stage.id === currentStageId ? 'text-foreground font-medium' : 'text-muted-foreground'
            )}>
              {stage.name}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
