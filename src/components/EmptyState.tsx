import { type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 md:py-24 px-6 text-center">
      <div
        className="h-[52px] w-[52px] rounded-xl border border-border flex items-center justify-center mb-5"
        style={{ animation: 'hero-scale-in 0.5s cubic-bezier(0.34,1.56,0.64,1) forwards' }}
      >
        <Icon className="h-6 w-6 text-muted-foreground/50" />
      </div>
      <h3
        className="text-[15px] font-semibold text-foreground mb-2"
        style={{ animation: 'stagger-fade 0.4s ease-out 0.15s both' }}
      >
        {title}
      </h3>
      <p
        className="text-[13px] text-muted-foreground max-w-[360px] leading-relaxed mb-6"
        style={{ animation: 'stagger-fade 0.4s ease-out 0.25s both' }}
      >
        {description}
      </p>
      {actionLabel && onAction && (
        <Button
          onClick={onAction}
          className="gap-2"
          style={{ animation: 'stagger-fade 0.4s ease-out 0.35s both' }}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}