import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import {
  CalendarEvent,
  EVENT_TYPE_TOKENS,
} from './types';
import { EventStateBadges } from './EventStateBadges';
import {
  format,
  isToday,
  isTomorrow,
  isYesterday,
  isSameDay,
  differenceInMinutes,
  isWithinInterval,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { MapPin, Users, CalendarX } from 'lucide-react';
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

  // Map of eventId -> true when overlapping with another event on the same day.
  const conflictMap = useMemo(() => {
    const map = new Map<string, boolean>();
    groups.forEach((g) => {
      const timed = g.events.filter((e) => !e.allDay);
      for (let i = 0; i < timed.length; i++) {
        for (let j = i + 1; j < timed.length; j++) {
          const a = timed[i];
          const b = timed[j];
          if (a.startsAt < b.endsAt && b.startsAt < a.endsAt) {
            map.set(a.id, true);
            map.set(b.id, true);
          }
        }
      }
    });
    return map;
  }, [groups]);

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
        <div className="max-w-[880px] mx-auto px-4 py-2">
          {groups.map((group, gi) => {
            const today = isToday(group.date);
            const isPastDay = group.date.getTime() < new Date().setHours(0, 0, 0, 0);

            // Mix of categories for this day
            const typeCounts = new Map<string, number>();
            group.events.forEach((ev) => {
              typeCounts.set(ev.eventType, (typeCounts.get(ev.eventType) || 0) + 1);
            });
            const typeOrder = Array.from(typeCounts.keys()).slice(0, 5);

            return (
              <section key={group.date.toISOString()} className={cn(gi > 0 && 'mt-1')}>
                {/* Day header — sticky marker on the timeline rail */}
                <header
                  className={cn(
                    'sticky top-0 z-10 grid grid-cols-[88px_1fr] items-center gap-4',
                    'py-2 pl-3 pr-2',
                    'bg-card/95 backdrop-blur-sm border-b border-border/60',
                  )}
                >
                  <div className="flex flex-col leading-tight">
                    <span
                      className={cn(
                        'text-[10px] uppercase tracking-[0.12em] font-semibold',
                        today ? 'text-primary' : isPastDay ? 'text-muted-foreground/50' : 'text-muted-foreground/70',
                      )}
                    >
                      {format(group.date, 'EEE', { locale: ptBR })}
                    </span>
                    <span
                      className={cn(
                        'text-[18px] font-semibold tabular-nums tracking-tight -mt-0.5',
                        today ? 'text-primary' : isPastDay ? 'text-muted-foreground/60' : 'text-foreground',
                      )}
                    >
                      {format(group.date, 'd')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={cn(
                        'text-[12px] font-semibold tracking-tight truncate',
                        today ? 'text-primary' : 'text-foreground',
                      )}
                    >
                      {today ? 'Hoje' : group.label.charAt(0).toUpperCase() + group.label.slice(1)}
                    </span>
                    <span className="text-[11px] text-muted-foreground/55 capitalize truncate">
                      · {format(group.date, "MMMM yyyy", { locale: ptBR })}
                    </span>
                    <div className="ml-auto flex items-center gap-2">
                      <div className="flex items-center gap-[2px]" aria-hidden="true">
                        {typeOrder.map((t) => {
                          const tok = EVENT_TYPE_TOKENS[t as keyof typeof EVENT_TYPE_TOKENS];
                          return (
                            <span
                              key={t}
                              className={cn('h-1.5 w-1.5 rounded-full', tok.textClass.replace('text-', 'bg-'))}
                            />
                          );
                        })}
                      </div>
                      <span className="text-[11px] tabular-nums text-muted-foreground/70 font-semibold">
                        {group.events.length}
                      </span>
                    </div>
                  </div>
                </header>

                {/* Rail + events */}
                <div className="relative grid grid-cols-[88px_1fr] gap-4 pl-3 pr-2 py-1">
                  {/* vertical rail */}
                  <div
                    aria-hidden="true"
                    className="absolute left-[120px] top-0 bottom-0 w-px bg-border/60"
                  />

                  {group.events.map((ev) => {
                    const token = EVENT_TYPE_TOKENS[ev.eventType];
                    const Icon = token.icon;
                    const duration = differenceInMinutes(ev.endsAt, ev.startsAt);
                    const durationStr =
                      duration >= 60
                        ? `${Math.floor(duration / 60)}h${duration % 60 > 0 ? ` ${duration % 60}min` : ''}`
                        : `${duration}min`;
                    const originLabel = ev.relatedEntity?.label;
                    const hasConflict = conflictMap.get(ev.id) === true;
                    const isHappeningNow =
                      !ev.allDay &&
                      isWithinInterval(new Date(), { start: ev.startsAt, end: ev.endsAt });
                    const isSelected = ev.id === selectedEventId;
                    const eventIsPast = ev.endsAt.getTime() < Date.now();

                    return (
                      <div key={ev.id} className="contents">
                        {/* time + rail dot */}
                        <div className="relative flex items-start justify-end pr-3 pt-2 text-right">
                          {ev.allDay ? (
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                              Dia inteiro
                            </span>
                          ) : (
                            <div className="leading-tight">
                              <div className={cn(
                                'text-[12.5px] font-semibold tabular-nums',
                                eventIsPast && !isHappeningNow ? 'text-muted-foreground/60' : 'text-foreground',
                              )}>
                                {format(ev.startsAt, 'HH:mm')}
                              </div>
                              <div className="text-[10px] tabular-nums text-muted-foreground/55">
                                {format(ev.endsAt, 'HH:mm')}
                              </div>
                            </div>
                          )}
                          {/* dot on rail */}
                          <span
                            aria-hidden="true"
                            className={cn(
                              'absolute top-[10px] -right-[5px] h-2 w-2 rounded-full ring-2 ring-card',
                              token.accentClass,
                              isHappeningNow && 'ring-[hsl(var(--status-error)/0.25)]',
                            )}
                          />
                        </div>

                        {/* card */}
                        <button
                          type="button"
                          onClick={(e) => onEventClick(ev, e.currentTarget)}
                          className={cn(
                            'group text-left rounded-[6px] px-3 py-2 border transition-colors',
                            'border-transparent hover:bg-muted/40 hover:border-border/60',
                            isSelected && 'bg-primary/[0.04] border-primary/30',
                            hasConflict && !isSelected && 'border-[hsl(var(--status-warning)/0.45)] bg-[hsl(var(--status-warning)/0.04)]',
                            eventIsPast && !isSelected && !hasConflict && 'opacity-75',
                          )}
                        >
                          {/* Title row */}
                          <div className="flex items-center gap-1.5 min-w-0">
                            <Icon className={cn('h-3 w-3 shrink-0', token.textClass)} />
                            <span className="text-[13px] font-semibold text-foreground truncate">
                              {ev.title}
                            </span>
                            <EventStateBadges event={ev} hasConflict={hasConflict} size="sm" />
                            {isHappeningNow && (
                              <span
                                className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wide text-[hsl(var(--status-error))]"
                                aria-label="Em andamento"
                              >
                                <span className="relative flex h-1.5 w-1.5">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[hsl(var(--status-error))] opacity-75" />
                                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[hsl(var(--status-error))]" />
                                </span>
                                Ao vivo
                              </span>
                            )}
                            <span className={cn(
                              'ml-auto shrink-0 text-[10px] uppercase tracking-wider font-semibold',
                              token.textClass, 'opacity-70',
                            )}>
                              {token.label}
                            </span>
                          </div>

                          {/* Metadata row */}
                          <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground/80 min-w-0">
                            {!ev.allDay && (
                              <span className="tabular-nums font-medium text-muted-foreground">
                                {durationStr}
                              </span>
                            )}
                            {ev.location && (
                              <>
                                <span className="text-muted-foreground/30">·</span>
                                <span className="inline-flex items-center gap-1 truncate max-w-[220px]">
                                  <MapPin className="h-2.5 w-2.5 shrink-0 text-muted-foreground/50" />
                                  {ev.location}
                                </span>
                              </>
                            )}
                            {ev.attendees && ev.attendees.length > 0 && (
                              <>
                                <span className="text-muted-foreground/30">·</span>
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <Users className="h-2.5 w-2.5 text-muted-foreground/50" />
                                  {ev.attendees.length}
                                </span>
                              </>
                            )}
                            {originLabel && (
                              <>
                                <span className="text-muted-foreground/30">·</span>
                                <span className="truncate max-w-[200px] text-muted-foreground">
                                  {originLabel}
                                </span>
                              </>
                            )}
                            {ev.source === 'external' && ev.externalSource === 'google' && (
                              <>
                                <span className="text-muted-foreground/30">·</span>
                                <span className="text-muted-foreground">Google</span>
                              </>
                            )}
                            {hasConflict && (
                              <span className="ml-auto inline-flex items-center gap-1 px-1.5 py-px rounded-[3px] bg-[hsl(var(--status-warning)/0.15)] text-[10px] font-semibold text-[hsl(var(--status-warning))]">
                                Conflito
                              </span>
                            )}
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
