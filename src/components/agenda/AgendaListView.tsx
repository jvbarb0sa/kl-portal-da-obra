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
        <div className="max-w-[720px] mx-auto py-2">
          {groups.map((group) => {
            const today = isToday(group.date);
            return (
              <div key={group.date.toISOString()} className="mb-1">
                {/* Day header */}
                <div className="sticky top-0 z-10 bg-card px-4 py-2.5">
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col items-center justify-center w-11 shrink-0">
                      <span className={cn(
                        'text-[10px] uppercase tracking-wider font-semibold',
                        today ? 'text-primary' : 'text-muted-foreground/70'
                      )}>
                        {format(group.date, 'EEE', { locale: ptBR })}
                      </span>
                      <span className={cn(
                        'flex items-center justify-center h-9 w-9 rounded-full text-[18px] font-semibold tabular-nums',
                        today
                          ? 'text-primary font-bold'
                          : 'text-foreground'
                      )}>
                        {format(group.date, 'd')}
                      </span>
                      {today && (
                        <span className="h-1 w-1 rounded-full bg-primary mt-0.5" aria-hidden="true" />
                      )}
                    </div>
                    {!today && (
                      <span className="text-[11px] text-muted-foreground/40 capitalize">
                        {format(group.date, "MMMM yyyy", { locale: ptBR })}
                      </span>
                    )}
                    <span className="ml-auto text-[11px] text-muted-foreground tabular-nums font-mono-data">
                      {group.events.length} {group.events.length === 1 ? 'evento' : 'eventos'}
                    </span>
                  </div>
                </div>

                {/* Events list */}
                <div className="pl-[60px] pr-4 space-y-1 pb-2">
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

                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={(e) => onEventClick(ev, e.currentTarget)}
                        className={cn(
                          'w-full text-left flex items-start gap-3 px-3 py-2 rounded-[6px] transition-all',
                          'hover:bg-muted/50',
                          'border border-transparent',
                          ev.id === selectedEventId && 'bg-primary/5 border-primary/15'
                        )}
                      >
                        <div className={cn('w-[3px] self-stretch rounded-full shrink-0 mt-0.5', token.accentClass)} />

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-semibold text-foreground truncate">
                              {ev.title}
                            </span>
                            {recurring && (
                              <Repeat className="h-3 w-3 text-muted-foreground/50 shrink-0" aria-label="Recorrente" />
                            )}
                            {isPrivate && (
                              <Lock className="h-3 w-3 text-muted-foreground/50 shrink-0" aria-label="Privado" />
                            )}
                            {isProjected && (
                              <Link2 className="h-3 w-3 text-muted-foreground/50 shrink-0" aria-label="De outro módulo" />
                            )}
                            {isExternal && (
                              <Cloud className="h-3 w-3 text-muted-foreground/50 shrink-0" aria-label="Sincronizado" />
                            )}
                          </div>

                          <div className="flex items-center gap-3 mt-1 flex-wrap">
                            {ev.allDay ? (
                              <span className="text-[11px] font-medium text-muted-foreground/60">
                                Dia inteiro
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
                                <Clock className="h-3 w-3 text-muted-foreground/40" />
                                {format(ev.startsAt, 'HH:mm')} – {format(ev.endsAt, 'HH:mm')}
                                <span className="text-muted-foreground/40 ml-0.5">({durationStr})</span>
                              </span>
                            )}
                            {ev.location && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground truncate max-w-[180px]">
                                <MapPin className="h-3 w-3 shrink-0 text-muted-foreground/40" />
                                {ev.location}
                              </span>
                            )}
                            {ev.attendees && ev.attendees.length > 0 && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                                <Users className="h-3 w-3 text-muted-foreground/40" />
                                {ev.attendees.length}
                              </span>
                            )}
                          </div>

                          {ev.description && (
                            <p className="mt-1 text-[11px] text-muted-foreground/50 line-clamp-1">
                              {ev.description}
                            </p>
                          )}
                        </div>

                        <div className={cn(
                          'shrink-0 mt-0.5 flex items-center justify-center h-6 w-6 rounded-md',
                          token.bgClass
                        )}>
                          <Icon className={cn('h-3 w-3', token.textClass)} />
                        </div>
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
