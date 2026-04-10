import { useMemo, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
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

const WEEKDAY_LABELS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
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

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    events.forEach((ev) => {
      const key = ev.startsAt.toDateString();
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(ev);
    });
    map.forEach((list) =>
      list.sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())
    );
    return map;
  }, [events]);

  return (
    <div
      className={cn(
        'relative flex flex-col h-full overflow-hidden',
        'rounded-lg border border-border bg-card',
      )}
    >
      {/* Weekday header */}
      <div className={cn(
        'grid grid-cols-7',
        'bg-muted/40 dark:bg-muted/20',
        'border-b border-border',
      )}>
        {WEEKDAY_LABELS.map((label, i) => (
          <div
            key={label}
            className={cn(
              'px-3 py-3 text-center',
              i > 0 && 'border-l border-border/40',
            )}
          >
            <span className="text-[10px] uppercase tracking-[0.12em] font-semibold text-muted-foreground/70">
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div className="flex-1 grid grid-cols-7 auto-rows-fr">
        {days.map((day, idx) => {
          const dayKey = day.toDateString();
          const dayEvents = eventsByDay.get(dayKey) || [];
          const visibleEvents = dayEvents.slice(0, MAX_VISIBLE_EVENTS);
          const hiddenCount = dayEvents.length - visibleEvents.length;

          const inMonth = isSameMonth(day, anchorDate);
          const today = isToday(day);
          const isDrop = dropTargetKey === format(day, 'yyyy-MM-dd');

          const col = idx % 7;
          const row = Math.floor(idx / 7);

          return (
            <motion.div
              key={dayKey}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, delay: idx * 0.006, ease: 'easeOut' }}
              className={cn(
                'group relative flex flex-col items-stretch text-left',
                'min-h-[100px] p-2 cursor-pointer',
                'transition-colors duration-200',

                col > 0 && 'border-l border-border/50',
                row > 0 && 'border-t border-border/50',

                inMonth
                  ? 'bg-card'
                  : 'bg-muted/30 dark:bg-muted/10',

                inMonth && 'bg-gradient-to-b from-card to-black-haze-50/30 dark:from-card dark:to-black-haze-950/20',

                today && [
                  'bg-primary/[0.025] dark:bg-primary/[0.05]',
                  'ring-1 ring-inset ring-primary/25',
                ],

                isDrop && 'bg-primary/[0.08]',

                'hover:bg-black-haze-50/80 dark:hover:bg-black-haze-900/40',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset focus-visible:z-10',
              )}
              onClick={() => onDayClick?.(day)}
              onDragOver={handleDragOver(format(day, 'yyyy-MM-dd'))}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop(day)}
            >
              {/* Day number */}
              <div className="flex items-start justify-between mb-1.5">
                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      'text-[13px] font-semibold tabular-nums',
                      !inMonth && 'text-muted-foreground/40',
                      inMonth && !today && 'text-foreground/85',
                      today && 'text-primary font-bold',
                    )}
                  >
                    {format(day, 'd')}
                  </span>
                  {today && (
                    <span className="h-1 w-1 rounded-full bg-primary shrink-0" aria-hidden="true" />
                  )}
                </div>

                {hiddenCount > 0 && (
                  <span className="text-[10px] text-muted-foreground/70 tabular-nums">
                    +{hiddenCount}
                  </span>
                )}
              </div>

              {/* Events */}
              <div className="flex-1 flex flex-col gap-1 min-h-0">
                {visibleEvents.map((ev) => {
                  const token = EVENT_TYPE_TOKENS[ev.eventType];
                  const startStr = format(ev.startsAt, 'HH:mm');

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
                        'flex items-center gap-1.5 w-full',
                        'h-[18px] px-1.5 rounded-[3px]',
                        'transition-all duration-150',
                        'hover:bg-black-haze-100/60 dark:hover:bg-black-haze-800/40',
                        'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary focus-visible:ring-offset-1',
                        ev.id === selectedEventId && 'ring-1 ring-primary ring-offset-1 ring-offset-card',
                      )}
                      aria-label={`${token.label}: ${ev.title} às ${startStr}`}
                    >
                      <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', token.accentClass)} aria-hidden="true" />
                      {!ev.allDay && (
                        <span className="text-[10px] text-muted-foreground tabular-nums shrink-0">
                          {startStr}
                        </span>
                      )}
                      <span className="text-[11px] font-medium text-foreground truncate">
                        {ev.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
