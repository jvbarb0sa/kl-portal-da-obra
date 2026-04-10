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
  isYesterday,
  isSameDay,
  differenceInMinutes,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { MapPin, Repeat, Clock, Users } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface AgendaListViewProps {
  events: CalendarEvent[];
  selectedEventId?: string;
  onEventClick: (event: CalendarEvent, anchor: HTMLElement) => void;
}

interface DayGroup {
  date: Date;
  label: string;
  events: CalendarEvent[];
}

function getDayLabel(date: Date): string {
  if (isToday(date)) return 'Hoje';
  if (isTomorrow(date)) return 'Amanhã';
  if (isYesterday(date)) return 'Ontem';
  return format(date, "EEEE, d 'de' MMMM", { locale: ptBR });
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
        current = {
          date: ev.startsAt,
          label: getDayLabel(ev.startsAt),
          events: [],
        };
        result.push(current);
      }
      current.events.push(ev);
    });

    return result;
  }, [events]);

  if (events.length === 0) {
    return (
      <div className="bg-card border border-border rounded-[6px] flex items-center justify-center h-full">
        <div className="text-center py-16 space-y-2">
          <Clock className="h-8 w-8 text-muted-foreground/30 mx-auto" />
          <p className="text-[13px] text-muted-foreground">
            Nenhum evento neste período.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-[6px] flex flex-col overflow-hidden h-full">
      <ScrollArea className="flex-1">
        <div className="divide-y divide-border/30">
          {groups.map((group) => (
            <div key={group.date.toISOString()}>
              {/* Day header */}
              <div className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm px-5 py-2.5 border-b border-border/40">
                <h3 className="text-[13px] font-semibold text-foreground capitalize">
                  {group.label}
                </h3>
                <p className="text-[10px] text-muted-foreground/60 tabular-nums">
                  {format(group.date, "dd/MM/yyyy")} · {group.events.length} evento{group.events.length !== 1 ? 's' : ''}
                </p>
              </div>

              {/* Events list */}
              <div className="divide-y divide-border/20">
                {group.events.map((ev) => {
                  const token = EVENT_TYPE_TOKENS[ev.eventType];
                  const Icon = token.icon;
                  const duration = differenceInMinutes(ev.endsAt, ev.startsAt);
                  const durationStr = duration >= 60
                    ? `${Math.floor(duration / 60)}h${duration % 60 > 0 ? `${duration % 60}min` : ''}`
                    : `${duration}min`;
                  const recurring = isRecurringEvent(ev);

                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={(e) => onEventClick(ev, e.currentTarget)}
                      className={cn(
                        'w-full text-left flex items-start gap-3 px-5 py-3 transition-all',
                        'hover:bg-muted/40',
                        ev.id === selectedEventId && 'bg-primary/5 ring-1 ring-inset ring-primary/20'
                      )}
                    >
                      {/* Time column */}
                      <div className="w-[52px] shrink-0 pt-0.5">
                        {ev.allDay ? (
                          <span className="text-[11px] font-medium text-muted-foreground">
                            Dia inteiro
                          </span>
                        ) : (
                          <div className="tabular-nums">
                            <div className="text-[13px] font-semibold text-foreground">
                              {format(ev.startsAt, 'HH:mm')}
                            </div>
                            <div className="text-[10px] text-muted-foreground">
                              {format(ev.endsAt, 'HH:mm')}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Accent bar */}
                      <div className={cn('w-[3px] self-stretch rounded-full shrink-0', token.accentClass)} />

                      {/* Content */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <Icon className={cn('h-3.5 w-3.5 shrink-0', token.textClass)} />
                          <span className="text-[13px] font-semibold text-foreground truncate">
                            {ev.title}
                          </span>
                          {recurring && (
                            <Repeat className="h-3 w-3 text-muted-foreground/50 shrink-0" />
                          )}
                        </div>

                        <div className="flex items-center gap-3 flex-wrap">
                          {!ev.allDay && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                              <Clock className="h-2.5 w-2.5" />
                              {durationStr}
                            </span>
                          )}
                          {ev.location && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground truncate max-w-[200px]">
                              <MapPin className="h-2.5 w-2.5 shrink-0" />
                              {ev.location}
                            </span>
                          )}
                          {ev.attendees && ev.attendees.length > 0 && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                              <Users className="h-2.5 w-2.5" />
                              {ev.attendees.length}
                            </span>
                          )}
                        </div>

                        {ev.description && (
                          <p className="text-[11px] text-muted-foreground/70 line-clamp-1">
                            {ev.description}
                          </p>
                        )}
                      </div>

                      {/* Type pill */}
                      <span className={cn(
                        'text-[9px] font-semibold px-2 py-0.5 rounded-full shrink-0 self-start mt-0.5',
                        token.pillClass
                      )}>
                        {token.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
