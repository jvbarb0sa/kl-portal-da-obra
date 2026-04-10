import { useMemo, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import {
  CalendarEvent,
  EVENT_TYPE_TOKENS,
} from './types';
import {
  addDays,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  format,
  isSameMonth,
  isSameDay,
  isToday,
  differenceInMinutes,
  addMinutes,
  setHours,
  setMinutes,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface MonthViewProps {
  anchorDate: Date;
  events: CalendarEvent[];
  selectedEventId?: string;
  onEventClick: (event: CalendarEvent, anchor: HTMLElement) => void;
  onDayClick?: (date: Date) => void;
  onEventMove?: (eventId: string, newStart: Date, newEnd: Date) => void;
}

const WEEKDAY_LABELS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const MAX_VISIBLE_EVENTS = 3;

export function MonthView({
  anchorDate,
  events,
  selectedEventId,
  onEventClick,
  onDayClick,
  onEventMove,
}: MonthViewProps) {
  const [dropTargetKey, setDropTargetKey] = useState<string | null>(null);

  const handleDragOver = useCallback(
    (dayKey: string) => (e: React.DragEvent<HTMLDivElement>) => {
      if (!e.dataTransfer.types.includes('application/calendar-event-id')) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      setDropTargetKey(dayKey);
    },
    []
  );

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setDropTargetKey(null);
  }, []);

  const handleDrop = useCallback(
    (day: Date) => (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDropTargetKey(null);
      const eventId = e.dataTransfer.getData('application/calendar-event-id');
      const oldStart = e.dataTransfer.getData('application/calendar-event-start');
      const oldEnd = e.dataTransfer.getData('application/calendar-event-end');
      if (!eventId || !oldStart || !oldEnd || !onEventMove) return;

      const prev = new Date(oldStart);
      const duration = differenceInMinutes(new Date(oldEnd), prev);
      // Keep the same time-of-day, just change the date
      const newStart = setMinutes(setHours(day, prev.getHours()), prev.getMinutes());
      const newEnd = addMinutes(newStart, duration);
      onEventMove(eventId, newStart, newEnd);
    },
    [onEventMove]
  );
  const monthStart = startOfMonth(anchorDate);
  const monthEnd = endOfMonth(anchorDate);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  // Build array of all days in the grid
  const days = useMemo(() => {
    const result: Date[] = [];
    let current = gridStart;
    while (current <= gridEnd) {
      result.push(current);
      current = addDays(current, 1);
    }
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gridStart.getTime(), gridEnd.getTime()]);

  // Group events by day
  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    events.forEach((ev) => {
      const key = format(ev.startsAt, 'yyyy-MM-dd');
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(ev);
    });
    return map;
  }, [events]);

  const weeks = useMemo(() => {
    const result: Date[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      result.push(days.slice(i, i + 7));
    }
    return result;
  }, [days]);

  return (
    <div className="bg-card border border-border rounded-[6px] flex flex-col overflow-hidden h-full">
      {/* Weekday header */}
      <div className="grid grid-cols-7 border-b border-border/60 bg-card/90 backdrop-blur-sm">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="text-center py-2.5 text-[10px] uppercase tracking-[0.08em] font-semibold text-muted-foreground/60 border-l border-border/40 first:border-l-0"
          >
            {label}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div className="flex-1 overflow-y-auto">
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 border-b border-border/30 last:border-b-0">
            {week.map((day) => {
              const dayKey = format(day, 'yyyy-MM-dd');
              const dayEvents = eventsByDay.get(dayKey) || [];
              const inMonth = isSameMonth(day, anchorDate);
              const today = isToday(day);
              const overflow = dayEvents.length - MAX_VISIBLE_EVENTS;

              return (
                <div
                  key={dayKey}
                  className={cn(
                    'relative min-h-[100px] border-l border-border/40 first:border-l-0 p-1.5 transition-colors cursor-pointer hover:bg-muted/30',
                    !inMonth && 'bg-muted/10',
                    dropTargetKey === dayKey && 'bg-primary/10 ring-1 ring-inset ring-primary/30'
                  )}
                  onClick={() => onDayClick?.(day)}
                  onDragOver={handleDragOver(dayKey)}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop(day)}
                >
                  {/* Day number */}
                  <div className="flex items-center justify-end mb-1">
                    <span
                      className={cn(
                        'flex items-center justify-center h-6 w-6 rounded-md text-[12px] font-semibold tabular-nums',
                        today
                          ? 'bg-primary text-primary-foreground'
                          : inMonth
                            ? 'text-foreground'
                            : 'text-muted-foreground/40'
                      )}
                    >
                      {format(day, 'd')}
                    </span>
                  </div>

                  {/* Events */}
                  <div className="space-y-0.5">
                    {dayEvents.slice(0, MAX_VISIBLE_EVENTS).map((ev) => {
                      const token = EVENT_TYPE_TOKENS[ev.eventType];
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          draggable={ev.source === 'manual'}
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/calendar-event-id', ev.id);
                            e.dataTransfer.setData('application/calendar-event-start', ev.startsAt.toISOString());
                            e.dataTransfer.setData('application/calendar-event-end', ev.endsAt.toISOString());
                            e.dataTransfer.effectAllowed = 'move';
                            requestAnimationFrame(() => {
                              (e.target as HTMLElement).style.opacity = '0.4';
                            });
                          }}
                          onDragEnd={(e) => {
                            (e.target as HTMLElement).style.opacity = '1';
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onEventClick(ev, e.currentTarget);
                          }}
                          className={cn(
                            'w-full text-left rounded px-1.5 py-0.5 text-[10px] font-medium leading-tight truncate transition-all',
                            'hover:shadow-sm',
                            token.pillClass,
                            ev.id === selectedEventId && 'ring-1 ring-primary ring-offset-1 ring-offset-background'
                          )}
                        >
                          {!ev.allDay && (
                            <span className="text-[9px] opacity-70 mr-1">
                              {format(ev.startsAt, 'HH:mm')}
                            </span>
                          )}
                          {ev.title}
                        </button>
                      );
                    })}
                    {overflow > 0 && (
                      <button
                        type="button"
                        className="w-full text-left text-[10px] text-muted-foreground hover:text-foreground px-1.5 py-0.5 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDayClick?.(day);
                        }}
                      >
                        +{overflow} mais
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
