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
          'rounded-[4px] overflow-hidden',
          'transition-all duration-100',
          'hover:brightness-95',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-card',
          token.bgClass,
          isProjected && 'opacity-80',
          isSelected && 'ring-2 ring-primary ring-offset-1 ring-offset-card',
          isDraggable && 'cursor-grab active:cursor-grabbing'
        )}
        aria-label={`${token.label}: ${event.title}, ${startStr} até ${endStr}`}
      >
        {/* Left accent bar */}
        <div
          className={cn('absolute left-0 top-0 bottom-0 w-[3px] rounded-l-[4px]', token.accentClass)}
          aria-hidden="true"
        />

        <div className={cn('pl-2.5 pr-1.5', compact ? 'py-0.5' : 'py-1')}>
          <div className="flex items-start gap-1">
            <div className="flex-1 min-w-0">
              <div
                className={cn(
                  'text-[11px] font-semibold leading-tight truncate',
                  token.textClass
                )}
              >
                {event.title}
              </div>

              {!compact && (
                <div className="text-[10px] mt-0.5 truncate tabular-nums" style={{ color: 'inherit', opacity: 0.6 }}>
                  {startStr} – {endStr}
                  {event.location && (
                    <span> · {event.location}</span>
                  )}
                </div>
              )}
            </div>

            {/* Status icons */}
            <div className="flex items-center gap-0.5 shrink-0 mt-0.5">
              {recurring && (
                <Repeat className="h-2.5 w-2.5 text-muted-foreground/50" aria-label="Evento recorrente" />
              )}
              {isProjected && (
                <Link2 className="h-2.5 w-2.5 text-muted-foreground/50" aria-label="Projetado" />
              )}
              {isExternal && (
                <Cloud className="h-2.5 w-2.5 text-muted-foreground/50" aria-label="Sincronizado" />
              )}
              {event.visibility === 'private' && (
                <Lock className="h-2.5 w-2.5 text-muted-foreground/50" aria-label="Privado" />
              )}
            </div>
          </div>
        </div>
      </button>
    );
  }
);
