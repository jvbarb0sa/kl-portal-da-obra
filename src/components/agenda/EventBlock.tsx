import { forwardRef, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Lock, Repeat, Link2, Cloud } from 'lucide-react';
import {
  CalendarEvent,
  EVENT_TYPE_TOKENS,
  isRecurringEvent,
} from './types';
import { format, isPast } from 'date-fns';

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
          bgClass: 'bg-[hsl(var(--status-error)/0.12)]',
          borderClass: 'border-[hsl(var(--status-error)/0.4)]',
          textClass: 'text-[hsl(var(--status-error))]',
          accentClass: 'bg-[hsl(var(--status-error))]',
        }
      : baseToken;

    const Icon = token.icon;
    const isProjected = event.source === 'projected';
    const isExternal = event.source === 'external';
    const recurring = isRecurringEvent(event);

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
      // Add drag ghost opacity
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
          'rounded-md border overflow-hidden',
          'transition-all duration-150',
          'hover:shadow-sm hover:-translate-y-[0.5px]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-background',
          token.bgClass,
          token.borderClass,
          isProjected && 'border-dashed',
          isSelected && 'ring-2 ring-primary ring-offset-1 ring-offset-background',
          isDraggable && 'cursor-grab active:cursor-grabbing'
        )}
        aria-label={`${token.label}: ${event.title}, ${startStr} até ${endStr}`}
      >
        <div
          className={cn('absolute left-0 top-0 bottom-0 w-[3px]', token.accentClass)}
          aria-hidden="true"
        />

        <div className={cn('pl-2 pr-1.5', compact ? 'py-0.5' : 'py-1')}>
          <div className="flex items-start gap-1">
            <Icon
              className={cn('h-3 w-3 shrink-0 mt-[2px]', token.textClass)}
              aria-hidden="true"
            />

            <div className="flex-1 min-w-0">
              <div
                className={cn(
                  'text-[11.5px] font-semibold leading-tight truncate',
                  token.textClass
                )}
              >
                {event.title}
              </div>

              {!compact && (
                <div className="text-[10px] text-muted-foreground mt-0.5 truncate tabular-nums">
                  {startStr}–{endStr}
                  {event.location && (
                    <span className="text-muted-foreground/70"> • {event.location}</span>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              {recurring && (
                <Repeat className="h-2.5 w-2.5 text-muted-foreground/70" aria-label="Evento recorrente" />
              )}
              {isProjected && (
                <Link2 className="h-2.5 w-2.5 text-muted-foreground/70" aria-label="Projetado de outro módulo" />
              )}
              {isExternal && (
                <Cloud className="h-2.5 w-2.5 text-muted-foreground/70" aria-label="Sincronizado" />
              )}
              {event.visibility === 'private' && (
                <Lock className="h-2.5 w-2.5 text-muted-foreground/70" aria-label="Evento privado" />
              )}
            </div>
          </div>
        </div>
      </button>
    );
  }
);
