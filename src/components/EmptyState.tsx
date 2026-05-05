import { Button } from '@/components/ui/button';

import type { LucideIcon } from 'lucide-react';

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
      <div className="h-[52px] w-[52px] rounded-[6px] border border-border bg-muted flex items-center justify-center mb-5">
        <Icon className="h-5 w-5 text-muted-foreground" />
      </div>
      <h3 className="text-[15px] font-semibold text-foreground mb-2">
        {title}
      </h3>
      <p className="text-[13px] text-muted-foreground max-w-[360px] leading-relaxed mb-6">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="gap-2">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
