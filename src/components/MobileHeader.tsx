import { cn } from '@/lib/utils';
import { useScrollDirection } from '@/hooks/useScrollDirection';
import { ReactNode } from 'react';

interface MobileHeaderProps {
  children: ReactNode;
  className?: string;
}

export function MobileHeader({ children, className }: MobileHeaderProps) {
  const hidden = useScrollDirection();

  return (
    <header
      className={cn(
        'md:hidden sticky top-0 z-nav bg-card/95 backdrop-blur-lg border-b border-border transition-transform duration-300 ease-out',
        hidden ? '-translate-y-full' : 'translate-y-0',
        className
      )}
    >
      {children}
    </header>
  );
}
