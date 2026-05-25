import { forwardRef, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Lock, Repeat, Link2, Cloud } from 'lucide-react';
import {
  CalendarEvent,
  EVENT_TYPE_TOKENS,
  isRecurringEvent,
} from './types';
import { format, isPast, isWithinInterval } from 'date-fns';

interface EventBlockProps {
  event: CalendarEvent;
  isSelected?: boolean;
  compact?: boolean;
  draggable?: boolean;
  onClick?: (anchor: HTMLElement, event: CalendarEvent) => void;
}

export const EventBlock = forwardRef<HTMLButtonElement, EventBlockProps>(
  function EventBlock({ event, isSelected, compact, draggable = false, onClick }, forwardedRef) {
    const internalRef = useRef<HTMLButtonElement>(null);
    const buttonRef = (forwardedRef as React.RefObject<HTMLButtonElement>) || internalRef;

    const isOverdueDeadline =
      event.eventType === 'deadline' && isPast(event.endsAt);

    const baseToken = EVENT_TYPE_TOKENS[event.eventType];
    const token = isOverdueDeadline
      ? {
          ...baseToken,
          bgClass: 'bg-[hsl(var(--status-error)/0.14)]',
          borderClass: 'border-[hsl(var(--status-error)/0.4)]',
          textClass: 'text-[hsl(var(--status-error))]',
          accentClass: 'bg-[hsl(var(--status-error))]',
        }
      : baseToken;

    const Icon = token.icon;
    const isProjected = event.source === 'projected';
    const isExternal = event.source === 'external';
    const recurring = isRecurringEvent(event);
    const isHappeningNow = isWithinInterval(new Date(), {
      start: event.startsAt,
      end: event.endsAt,
    });

    const startStr = format(event.startsAt, 'HH:mm');
    const endStr = format(event.endsAt, 'HH:mm');

    const handleClick = () => {
      if (buttonRef.current) {
        onClick?.(buttonRef.current, event);
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleClick();
      }
    };

    const handleDragStart = (e: React.DragEvent<HTMLButtonElement>) => {
      if (!draggable || event.source !== 'manual') return;
      e.dataTransfer.setData('application/calendar-event-id', event.id);
      e.dataTransfer.setData('application/calendar-event-start', event.startsAt.toISOString());
      e.dataTransfer.setData('application/calendar-event-end', event.endsAt.toISOString());
      e.dataTransfer.effectAllowed = 'move';
      requestAnimationFrame(() => {
        if (buttonRef.current) buttonRef.current.style.opacity = '0.4';
      });
    };

    const handleDragEnd = () => {
      if (buttonRef.current) buttonRef.current.style.opacity = '1';
    };

    const isDraggable = draggable && event.source === 'manual';

    return (
      <button
        ref={buttonRef}
        type="button"
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        draggable={isDraggable}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        className={cn(
          'group relative w-full h-full text-left',
          'rounded-[6px] overflow-hidden',
          'transition-all duration-150',
          // Stronger categorical background (override token opacity)
          token.bgClass.replace('/0.12)', '/0.18)'),
          'border border-border/40',
          'border-l-[4px]',
          token.borderClass.replace('border-', 'border-l-'),
          // Hover: subtle brightness lift
          'hover:brightness-[0.96] dark:hover:brightness-110',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-card',
          isProjected && 'opacity-75 border-l-dashed',
          isHappeningNow && 'ring-1 ring-primary/60 shadow-[0_0_0_1px_hsl(var(--primary)/0.2)]',
          isSelected && 'ring-2 ring-primary ring-offset-1 ring-offset-card brightness-95',
          isDraggable && 'cursor-grab active:cursor-grabbing',
        )}
        aria-label={`${token.label}: ${event.title}, ${startStr} até ${endStr}`}
      >
        <div className={cn('px-2', compact ? 'py-[3px]' : 'py-1.5')}>
          {/* Title row */}
          <div className="flex items-center gap-1.5 min-w-0">
            <Icon
              className={cn(
                'shrink-0',
                compact ? 'h-3 w-3' : 'h-3.5 w-3.5',
                token.textClass,
              )}
              aria-hidden="true"
            />
            <span
              className={cn(
                'font-semibold truncate leading-tight tracking-tight',
                compact ? 'text-[11px]' : 'text-[12px]',
                token.textClass,
              )}
            >
              {event.title}
            </span>

            {/* Inline badges */}
            <div className="flex items-center gap-0.5 shrink-0 ml-auto">
              {recurring && (
                <Repeat className="h-2.5 w-2.5 text-muted-foreground/60" aria-label="Recorrente" />
              )}
              {isProjected && (
                <Link2 className="h-2.5 w-2.5 text-muted-foreground/60" aria-label="Projetado" />
              )}
              {isExternal && (
                <Cloud className="h-2.5 w-2.5 text-muted-foreground/60" aria-label="Sincronizado" />
              )}
              {event.visibility === 'private' && (
                <Lock className="h-2.5 w-2.5 text-muted-foreground/60" aria-label="Privado" />
              )}
            </div>
          </div>

          {/* Time + location (non-compact) */}
          {!compact && (
            <div className={cn(
              'text-[10.5px] mt-0.5 leading-tight truncate tabular-nums font-medium',
              token.textClass, 'opacity-80',
            )}>
              {startStr} – {endStr}
              {event.location && (
                <span className="opacity-75"> · {event.location}</span>
              )}
            </div>
          )}
        </div>
      </button>
    );
  }
);
