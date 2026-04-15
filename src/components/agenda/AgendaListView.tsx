import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import {
  CalendarEvent,
  EVENT_TYPE_TOKENS,
  isRecurringEvent,
} from './types';
import {
  format,
  isToday,
  isTomorrow,
  isSameDay,
  differenceInMinutes,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { MapPin, Repeat, Clock, Users, CalendarX } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface AgendaListViewProps {
  events: CalendarEvent[];
  selectedEventId?: string;
  onEventClick: (event: CalendarEvent, anchor: HTMLElement) => void;
}

interface DayGroup {
  date: Date;
  events: CalendarEvent[];
}

export function AgendaListView({
  events,
  selectedEventId,
  onEventClick,
}: AgendaListViewProps) {
  const groups = useMemo<DayGroup[]>(() => {
    const sorted = [...events].sort(
      (a, b) => a.startsAt.getTime() - b.startsAt.getTime()
    );
    const result: DayGroup[] = [];
    let current: DayGroup | null = null;

    sorted.forEach((ev) => {
      if (!current || !isSameDay(current.date, ev.startsAt)) {
        current = { date: ev.startsAt, events: [] };
        result.push(current);
      }
      current.events.push(ev);
    });

    return result;
  }, [events]);

  if (events.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center py-16 space-y-3">
          <CalendarX className="h-10 w-10 text-muted-foreground/15 mx-auto" />
          <p className="text-[13px] text-muted-foreground/60">
            Nenhum evento neste período.
          </p>
          <p className="text-[11px] text-muted-foreground/35">
            Clique em "Criar" para começar
          </p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="max-w-[680px] mx-auto py-4 px-4">
        {groups.map((group) => {
          const today = isToday(group.date);
          const tomorrow = isTomorrow(group.date);

          return (
            <div key={group.date.toISOString()} className="mb-6 last:mb-0">
              {/* Day header — Google Calendar style */}
              <div className="flex items-center gap-3 mb-2 px-1">
                <div className="flex flex-col items-center w-11 shrink-0">
                  <span className={cn(
                    'text-[10px] uppercase tracking-wider font-semibold',
                    today ? 'text-primary' : 'text-muted-foreground/50',
                  )}>
                    {format(group.date, 'EEE', { locale: ptBR })}
                  </span>
                  <span className={cn(
                    'flex items-center justify-center h-10 w-10 rounded-full text-[22px] font-light tabular-nums',
                    today
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground',
                  )}>
                    {format(group.date, 'd')}
                  </span>
                </div>
                {(today || tomorrow) && (
                  <span className="text-[11px] font-medium text-muted-foreground/50">
                    {today ? 'Hoje' : 'Amanhã'}
                  </span>
                )}
              </div>

              {/* Events */}
              <div className="ml-[56px] space-y-0.5">
                {group.events.map((ev) => (
                  <AgendaEventRow
                    key={ev.id}
                    event={ev}
                    isSelected={ev.id === selectedEventId}
                    onClick={(e) => onEventClick(ev, e)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}

function AgendaEventRow({
  event,
  isSelected,
  onClick,
}: {
  event: CalendarEvent;
  isSelected: boolean;
  onClick: (anchor: HTMLElement) => void;
}) {
  const token = EVENT_TYPE_TOKENS[event.eventType];
  const Icon = token.icon;
  const duration = differenceInMinutes(event.endsAt, event.startsAt);
  const durationStr = duration >= 60
    ? `${Math.floor(duration / 60)}h${duration % 60 > 0 ? `${duration % 60}min` : ''}`
    : `${duration}min`;
  const recurring = isRecurringEvent(event);

  return (
    <button
      type="button"
      onClick={(e) => onClick(e.currentTarget)}
      className={cn(
        'w-full text-left flex items-center gap-3 px-3 py-2 rounded-[6px]',
        'transition-colors duration-100',
        'hover:bg-muted/40',
        isSelected && 'bg-primary/5',
      )}
    >
      {/* Color dot */}
      <div className={cn(
        'h-2.5 w-2.5 rounded-full shrink-0',
        token.accentClass,
      )} />

      {/* Time column */}
      {event.allDay ? (
        <span className="w-[100px] shrink-0 text-[12px] font-medium text-muted-foreground/50">
          Dia inteiro
        </span>
      ) : (
        <span className="w-[100px] shrink-0 text-[12px] tabular-nums text-muted-foreground">
          {format(event.startsAt, 'HH:mm')} – {format(event.endsAt, 'HH:mm')}
        </span>
      )}

      {/* Title + metadata */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-[13px] font-medium text-foreground truncate">
            {event.title}
          </span>
          {recurring && (
            <Repeat className="h-3 w-3 text-muted-foreground/30 shrink-0" />
          )}
        </div>
        <div className="flex items-center gap-2.5 mt-0.5">
          {!event.allDay && (
            <span className="text-[11px] text-muted-foreground/40 tabular-nums">
              {durationStr}
            </span>
          )}
          {event.location && (
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground/40 truncate max-w-[160px]">
              <MapPin className="h-2.5 w-2.5 shrink-0" />
              {event.location}
            </span>
          )}
          {event.attendees && event.attendees.length > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground/40">
              <Users className="h-2.5 w-2.5" />
              {event.attendees.length}
            </span>
          )}
        </div>
      </div>

      {/* Type icon */}
      <Icon className={cn('h-4 w-4 shrink-0', token.textClass, 'opacity-40')} />
    </button>
  );
}
