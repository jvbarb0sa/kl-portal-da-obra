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
import { MapPin, Repeat, Clock, Users, CalendarX, Lock, Link2, Cloud } from 'lucide-react';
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
      <div className="flex items-center justify-center h-full rounded-lg border border-border bg-card">
        <div className="text-center py-16 space-y-3">
          <CalendarX className="h-10 w-10 text-muted-foreground/20 mx-auto" />
          <p className="text-[13px] text-muted-foreground">
            Nenhum evento neste período.
          </p>
          <p className="text-[11px] text-muted-foreground/50">
            Clique em "Novo evento" para começar
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden rounded-lg border border-border bg-card">
      <ScrollArea className="flex-1">
        <div className="max-w-[920px] mx-auto">
          {groups.map((group) => {
            const today = isToday(group.date);
            return (
              <div key={group.date.toISOString()}>
                {/* Day header */}
                <div className={cn(
                  'sticky top-0 z-10 px-5 py-2',
                  'bg-card/95 backdrop-blur-sm',
                  'border-b border-border/60',
                  'flex items-center gap-3',
                )}>
                  <span className={cn(
                    'flex items-center justify-center h-5 min-w-5 px-1.5 rounded-[4px] text-[11px] font-semibold tabular-nums',
                    today
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-foreground/80',
                  )}>
                    {format(group.date, 'd')}
                  </span>
                  <span className={cn(
                    'text-[12px] font-semibold tracking-tight',
                    today ? 'text-primary' : 'text-foreground',
                  )}>
                    {group.label}
                  </span>
                  <span className="text-[11px] text-muted-foreground/60 capitalize">
                    · {format(group.date, "MMMM yyyy", { locale: ptBR })}
                  </span>
                  <span className="ml-auto text-[11px] text-muted-foreground tabular-nums font-medium">
                    {group.events.length} {group.events.length === 1 ? 'evento' : 'eventos'}
                  </span>
                </div>

                {/* Events list */}
                <div className="px-2 py-1 space-y-px">
                  {group.events.map((ev) => {
                    const token = EVENT_TYPE_TOKENS[ev.eventType];
                    const Icon = token.icon;
                    const duration = differenceInMinutes(ev.endsAt, ev.startsAt);
                    const durationStr = duration >= 60
                      ? `${Math.floor(duration / 60)}h${duration % 60 > 0 ? `${duration % 60}min` : ''}`
                      : `${duration}min`;
                    const recurring = isRecurringEvent(ev);
                    const isPrivate = ev.visibility === 'private';
                    const isProjected = ev.source === 'projected';
                    const isExternal = ev.source === 'external';
                    const originLabel = ev.relatedEntity?.label;

                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={(e) => onEventClick(ev, e.currentTarget)}
                        className={cn(
                          'group w-full text-left grid grid-cols-[68px_1fr_auto] items-center gap-3 px-3 py-1.5 rounded-[6px] transition-colors',
                          'hover:bg-muted/40',
                          'border border-transparent',
                          ev.id === selectedEventId && 'bg-primary/5 border-primary/20'
                        )}
                      >
                        {/* Time column */}
                        <div className="flex items-center gap-2 shrink-0">
                          <div className={cn('w-[3px] h-6 rounded-full shrink-0', token.accentClass)} />
                          {ev.allDay ? (
                            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                              Dia
                            </span>
                          ) : (
                            <span className="text-[12px] font-semibold tabular-nums text-foreground/90">
                              {format(ev.startsAt, 'HH:mm')}
                            </span>
                          )}
                        </div>

                        {/* Main content */}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Icon className={cn('h-3 w-3 shrink-0', token.textClass)} />
                            <span className="text-[13px] font-semibold text-foreground truncate">
                              {ev.title}
                            </span>
                            {recurring && (
                              <Repeat className="h-3 w-3 text-muted-foreground/60 shrink-0" aria-label="Recorrente" />
                            )}
                            {isPrivate && (
                              <Lock className="h-3 w-3 text-muted-foreground/60 shrink-0" aria-label="Privado" />
                            )}
                            {isProjected && (
                              <Link2 className="h-3 w-3 text-muted-foreground/60 shrink-0" aria-label="De outro módulo" />
                            )}
                            {isExternal && (
                              <Cloud className="h-3 w-3 text-muted-foreground/60 shrink-0" aria-label="Sincronizado" />
                            )}
                          </div>

                          <div className="flex items-center gap-2.5 mt-0.5 flex-wrap text-[11px] text-muted-foreground/80">
                            {!ev.allDay && (
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Clock className="h-2.5 w-2.5 text-muted-foreground/50" />
                                {format(ev.endsAt, 'HH:mm')}
                                <span className="text-muted-foreground/50">· {durationStr}</span>
                              </span>
                            )}
                            {ev.location && (
                              <span className="inline-flex items-center gap-1 truncate max-w-[200px]">
                                <MapPin className="h-2.5 w-2.5 shrink-0 text-muted-foreground/50" />
                                {ev.location}
                              </span>
                            )}
                            {ev.attendees && ev.attendees.length > 0 && (
                              <span className="inline-flex items-center gap-1">
                                <Users className="h-2.5 w-2.5 text-muted-foreground/50" />
                                {ev.attendees.length}
                              </span>
                            )}
                            {originLabel && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-px rounded-[3px] bg-muted/60 text-[10px] font-medium text-muted-foreground truncate max-w-[180px]">
                                {originLabel}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Type label (right) */}
                        <span className={cn(
                          'shrink-0 text-[10px] uppercase tracking-wider font-semibold opacity-0 group-hover:opacity-100 transition-opacity',
                          token.textClass,
                        )}>
                          {token.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
