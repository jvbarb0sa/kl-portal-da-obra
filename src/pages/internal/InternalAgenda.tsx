import { useState, useMemo, useCallback } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, Plus, SlidersHorizontal,
  Calendar as CalendarIcon, CalendarDays, List,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  addWeeks, addMonths, startOfWeek, endOfWeek, startOfMonth, endOfMonth,
  format, isSameMonth,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/AuthProvider';
import { useIsMobile } from '@/hooks/use-mobile';

import { WeekView } from '@/components/agenda/WeekView';
import { MonthView } from '@/components/agenda/MonthView';
import { AgendaListView } from '@/components/agenda/AgendaListView';
import { QuickCreatePopover } from '@/components/agenda/QuickCreatePopover';
import { EventDetailPopover } from '@/components/agenda/EventDetailPopover';
import { NewEventDialog, NewEventPayload } from '@/components/agenda/NewEventDialog';
import {
  CalendarEvent, CalendarViewMode, EventType, ManualEventType,
  EVENT_TYPE_TOKENS,
} from '@/components/agenda/types';

interface QuickCreateState {
  open: boolean;
  anchor: HTMLElement | null;
  defaultStart: Date;
}

interface EventDetailState {
  open: boolean;
  anchor: HTMLElement | null;
  event: CalendarEvent | null;
}

function hydrateCalendarEvent(row: any): CalendarEvent {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description || undefined,
    startsAt: new Date(row.starts_at),
    endsAt: new Date(row.ends_at),
    allDay: row.all_day,
    eventType: row.event_type as EventType,
    source: (row.source || 'manual') as CalendarEvent['source'],
    location: row.location || undefined,
    visibility: (row.visibility || 'private') as CalendarEvent['visibility'],
    recurrenceRule: row.recurrence_rule || undefined,
    recurrenceParentId: row.recurrence_parent_id || undefined,
    isException: row.is_exception,
    exceptionDate: row.exception_date ? new Date(row.exception_date) : undefined,
    externalSource: row.external_source || undefined,
    externalId: row.external_id || undefined,
    relatedEntity: row.related_entity_type
      ? { type: row.related_entity_type, id: row.related_entity_id }
      : undefined,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export default function InternalAgenda() {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [anchorDate, setAnchorDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>(
    isMobile ? 'agenda' : 'week'
  );

  const [hiddenTypes, setHiddenTypes] = useState<Set<EventType>>(new Set());
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>();
  const [quickCreate, setQuickCreate] = useState<QuickCreateState>({
    open: false, anchor: null, defaultStart: new Date(),
  });
  const [eventDetail, setEventDetail] = useState<EventDetailState>({
    open: false, anchor: null, event: null,
  });
  const [newEventDialog, setNewEventDialog] = useState<{
    open: boolean;
    defaultStart?: Date;
    editEvent?: CalendarEvent | null;
  }>({ open: false });

  const { rangeStart, rangeEnd } = useMemo(() => {
    if (viewMode === 'week') {
      return {
        rangeStart: startOfWeek(anchorDate, { weekStartsOn: 1 }),
        rangeEnd: endOfWeek(anchorDate, { weekStartsOn: 1 }),
      };
    }
    if (viewMode === 'month') {
      return {
        rangeStart: startOfWeek(startOfMonth(anchorDate), { weekStartsOn: 1 }),
        rangeEnd: endOfWeek(endOfMonth(anchorDate), { weekStartsOn: 1 }),
      };
    }
    return { rangeStart: anchorDate, rangeEnd: addWeeks(anchorDate, 4) };
  }, [anchorDate, viewMode]);

  const { data: rawEvents = [], isLoading } = useQuery({
    queryKey: ['calendar', user?.id, rangeStart.toISOString(), rangeEnd.toISOString()],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase.rpc('get_user_calendar', {
        _user_id: user.id,
        _range_start: rangeStart.toISOString(),
        _range_end: rangeEnd.toISOString(),
      });
      if (error) throw error;
      return (data || []).map(hydrateCalendarEvent);
    },
    enabled: !!user?.id,
  });

  const visibleEvents = useMemo(() => {
    return rawEvents.filter((ev) => !hiddenTypes.has(ev.eventType));
  }, [rawEvents, hiddenTypes]);

  const createEventMutation = useMutation({
    mutationFn: async (payload: NewEventPayload) => {
      const { data: inserted, error } = await supabase
        .from('calendar_events')
        .insert({
          user_id: user!.id,
          title: payload.title,
          event_type: payload.eventType,
          starts_at: payload.startsAt.toISOString(),
          ends_at: payload.endsAt.toISOString(),
          all_day: payload.allDay,
          location: payload.location || null,
          description: payload.description || null,
          visibility: payload.visibility,
          recurrence_rule: payload.recurrenceRule || null,
        })
        .select('id')
        .single();
      if (error) throw error;

      if (payload.attendeeIds.length > 0 && inserted) {
        const { error: attError } = await supabase
          .from('calendar_event_attendees')
          .insert(
            payload.attendeeIds.map((uid) => ({
              event_id: inserted.id,
              user_id: uid,
              status: 'pending',
            }))
          );
        if (attError) console.error('Attendee insert error:', attError);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar', user?.id] });
      toast({ title: 'Evento criado', description: 'Seu evento foi adicionado à agenda.' });
      setNewEventDialog({ open: false });
    },
    onError: () => {
      toast({ title: 'Erro', description: 'Não foi possível criar o evento.', variant: 'destructive' });
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: async (payload: NewEventPayload & { id: string }) => {
      const { error } = await supabase
        .from('calendar_events')
        .update({
          title: payload.title,
          event_type: payload.eventType,
          starts_at: payload.startsAt.toISOString(),
          ends_at: payload.endsAt.toISOString(),
          all_day: payload.allDay,
          location: payload.location || null,
          description: payload.description || null,
          visibility: payload.visibility,
          recurrence_rule: payload.recurrenceRule || null,
        })
        .eq('id', payload.id);
      if (error) throw error;

      await supabase.from('calendar_event_attendees').delete().eq('event_id', payload.id);
      if (payload.attendeeIds.length > 0) {
        await supabase.from('calendar_event_attendees').insert(
          payload.attendeeIds.map((uid) => ({
            event_id: payload.id,
            user_id: uid,
            status: 'pending',
          }))
        );
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar', user?.id] });
      toast({ title: 'Evento atualizado' });
      setNewEventDialog({ open: false });
      setEventDetail({ open: false, anchor: null, event: null });
      setSelectedEventId(undefined);
    },
    onError: () => {
      toast({ title: 'Erro', description: 'Não foi possível atualizar o evento.', variant: 'destructive' });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (eventId: string) => {
      const { error } = await supabase
        .from('calendar_events')
        .delete()
        .eq('id', eventId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar', user?.id] });
      toast({ title: 'Evento excluído' });
    },
  });

  const moveEventMutation = useMutation({
    mutationFn: async ({ eventId, newStart, newEnd }: { eventId: string; newStart: Date; newEnd: Date }) => {
      const { error } = await supabase
        .from('calendar_events')
        .update({
          starts_at: newStart.toISOString(),
          ends_at: newEnd.toISOString(),
        })
        .eq('id', eventId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar', user?.id] });
      toast({ title: 'Evento movido', description: 'Horário atualizado com sucesso.' });
    },
    onError: () => {
      toast({ title: 'Erro', description: 'Não foi possível mover o evento.', variant: 'destructive' });
    },
  });

  const handleEventMove = useCallback((eventId: string, newStart: Date, newEnd: Date) => {
    moveEventMutation.mutate({ eventId, newStart, newEnd });
  }, [moveEventMutation]);

  const goToToday = useCallback(() => setAnchorDate(new Date()), []);
  const goPrevious = useCallback(() => {
    setAnchorDate((d) => viewMode === 'week' ? addWeeks(d, -1) : addMonths(d, -1));
  }, [viewMode]);
  const goNext = useCallback(() => {
    setAnchorDate((d) => viewMode === 'week' ? addWeeks(d, 1) : addMonths(d, 1));
  }, [viewMode]);

  const handleEmptySlotClick = useCallback((date: Date, anchor: HTMLElement) => {
    setEventDetail({ open: false, anchor: null, event: null });
    setQuickCreate({ open: true, anchor, defaultStart: date });
  }, []);

  const handleEventClick = useCallback((event: CalendarEvent, anchor: HTMLElement) => {
    setQuickCreate({ open: false, anchor: null, defaultStart: new Date() });
    setSelectedEventId(event.id);
    setEventDetail({ open: true, anchor, event });
  }, []);

  const handleQuickCreateSave = useCallback((payload: {
    title: string; eventType: ManualEventType; startsAt: Date; endsAt: Date;
  }) => {
    createEventMutation.mutate({
      ...payload,
      allDay: false,
      visibility: 'private',
      attendeeIds: [],
    });
  }, [createEventMutation]);

  const periodLabel = useMemo(() => {
    if (viewMode === 'week') {
      const ws = startOfWeek(anchorDate, { weekStartsOn: 1 });
      const we = endOfWeek(anchorDate, { weekStartsOn: 1 });
      if (isSameMonth(ws, we)) {
        return `${format(ws, 'd')} – ${format(we, "d 'de' MMMM", { locale: ptBR })}`;
      }
      return `${format(ws, 'd MMM', { locale: ptBR })} – ${format(we, "d MMM", { locale: ptBR })}`;
    }
    if (viewMode === 'month') {
      return format(anchorDate, "MMMM 'de' yyyy", { locale: ptBR });
    }
    return format(anchorDate, "d 'de' MMMM", { locale: ptBR });
  }, [anchorDate, viewMode]);

  const creatableTypes: EventType[] = [
    'meeting', 'site_visit', 'internal_task', 'focus_block', 'training', 'time_off',
  ];
  const projectedTypes: EventType[] = ['deadline', 'call', 'approval'];

  const activeFilterCount = hiddenTypes.size;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* ═══ HEADER ═══ */}
      <motion.header
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden bg-card border-b border-border"
      >
        <div
          className="absolute top-0 left-0 right-0 h-[3px]"
          style={{ background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary) / 0.4), transparent)' }}
        />
        {/* Row 1: title + CTA */}
        <div className="px-6 py-6 md:px-8 md:py-7 flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="text-[10px] uppercase tracking-[0.14em] font-semibold text-muted-foreground/60 mb-1.5">
              Operacional
            </div>
            <h1 className="text-[24px] font-semibold text-foreground tracking-normal leading-none">
              Agenda
            </h1>
            <p className="mt-1.5 text-[13px] text-muted-foreground leading-relaxed max-w-xl">
              Sua visão unificada de reuniões, visitas, prazos e tarefas.
            </p>
          </div>

          <Button
            onClick={() => setNewEventDialog({ open: true, defaultStart: new Date() })}
            className="gap-1.5 h-9 px-4 shrink-0"
          >
            <Plus className="h-4 w-4" />
            Novo evento
          </Button>
        </div>

        {/* Row 2: navigation + view switcher */}
        <div className="px-6 md:px-8 pb-5 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={goToToday}
              className="h-8 px-3 text-[12px] font-medium"
            >
              Hoje
            </Button>

            <div className="flex items-center gap-0.5 ml-1">
              <button
                onClick={goPrevious}
                className={cn(
                  'h-8 w-8 flex items-center justify-center rounded-md',
                  'text-muted-foreground hover:text-foreground',
                  'hover:bg-muted/70 transition-colors'
                )}
                aria-label="Período anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={goNext}
                className={cn(
                  'h-8 w-8 flex items-center justify-center rounded-md',
                  'text-muted-foreground hover:text-foreground',
                  'hover:bg-muted/70 transition-colors'
                )}
                aria-label="Próximo período"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <h2 className="ml-3 text-[17px] font-semibold text-foreground capitalize tracking-tight">
              {periodLabel}
            </h2>
          </div>

          <ViewSwitcher value={viewMode} onChange={setViewMode} />
        </div>
      </motion.header>

      {/* ═══ BODY: SIDEBAR + VIEW ═══ */}
      <div className="flex-1 flex min-h-0">
        {/* Sidebar */}
        {!isMobile && (
          <aside className={cn(
            'w-[260px] shrink-0 overflow-y-auto',
            'bg-card/20 dark:bg-card/10',
            'border-r border-border/60'
          )}>
            <div className="p-6 space-y-7">
              {/* Sidebar header */}
              <div className="flex items-center gap-2 pb-3 border-b border-border/50">
                <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground/70" />
                <span className="text-[10px] uppercase tracking-[0.14em] font-semibold text-muted-foreground/70">
                  Filtros
                </span>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setHiddenTypes(new Set())}
                    className="ml-auto text-[11px] text-primary hover:text-primary/80 transition-colors font-medium"
                  >
                    Limpar
                  </button>
                )}
              </div>

              {/* Creatable types */}
              <FilterSection label="Tipos de evento">
                {creatableTypes.map((type) => (
                  <FilterToggle
                    key={type}
                    type={type}
                    checked={!hiddenTypes.has(type)}
                    onChange={() => {
                      setHiddenTypes((prev) => {
                        const next = new Set(prev);
                        if (next.has(type)) next.delete(type);
                        else next.add(type);
                        return next;
                      });
                    }}
                  />
                ))}
              </FilterSection>

              {/* Projected types */}
              <FilterSection label="De outros módulos">
                {projectedTypes.map((type) => (
                  <FilterToggle
                    key={type}
                    type={type}
                    checked={!hiddenTypes.has(type)}
                    onChange={() => {
                      setHiddenTypes((prev) => {
                        const next = new Set(prev);
                        if (next.has(type)) next.delete(type);
                        else next.add(type);
                        return next;
                      });
                    }}
                  />
                ))}
              </FilterSection>
            </div>
          </aside>
        )}

        {/* Main view */}
        <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
          <div className="flex-1 p-4 md:p-6 overflow-hidden">
            <div className="h-full">
              {isLoading ? (
                <div className="flex items-center justify-center h-full text-muted-foreground text-[13px]">
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-5 w-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                    <span>Carregando agenda…</span>
                  </div>
                </div>
              ) : viewMode === 'week' ? (
                <WeekView
                  anchorDate={anchorDate}
                  events={visibleEvents}
                  selectedEventId={selectedEventId}
                  onEventClick={handleEventClick}
                  onEmptySlotClick={handleEmptySlotClick}
                  onEventMove={handleEventMove}
                />
              ) : viewMode === 'month' ? (
                <MonthView
                  anchorDate={anchorDate}
                  events={visibleEvents}
                  selectedEventId={selectedEventId}
                  onEventClick={handleEventClick}
                  onEventMove={handleEventMove}
                  onDayClick={(date) => {
                    setAnchorDate(date);
                    setViewMode('week');
                  }}
                />
              ) : (
                <AgendaListView
                  events={visibleEvents}
                  selectedEventId={selectedEventId}
                  onEventClick={handleEventClick}
                />
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="h-8 bg-muted/30 border-t border-border/50 flex items-center justify-between px-6">
            <span className="text-[11px] text-muted-foreground/60 tabular-nums">
              {visibleEvents.length} evento{visibleEvents.length !== 1 ? 's' : ''}
            </span>
            <span className="text-[11px] text-muted-foreground/40">
              {Intl.DateTimeFormat().resolvedOptions().timeZone}
            </span>
          </div>
        </main>
      </div>

      {/* Popovers */}
      <QuickCreatePopover
        open={quickCreate.open}
        anchor={quickCreate.anchor}
        defaultStart={quickCreate.defaultStart}
        onClose={() => setQuickCreate({ open: false, anchor: null, defaultStart: new Date() })}
        onSave={handleQuickCreateSave}
        onExpand={(payload) => {
          setQuickCreate({ open: false, anchor: null, defaultStart: new Date() });
          setNewEventDialog({ open: true, defaultStart: payload.startsAt });
        }}
      />

      <EventDetailPopover
        open={eventDetail.open}
        anchor={eventDetail.anchor}
        event={eventDetail.event}
        onClose={() => { setEventDetail({ open: false, anchor: null, event: null }); setSelectedEventId(undefined); }}
        onEdit={(ev) => {
          setEventDetail({ open: false, anchor: null, event: null });
          setNewEventDialog({ open: true, editEvent: ev });
        }}
        onDuplicate={(ev) => {
          createEventMutation.mutate({
            title: ev.title + ' (cópia)',
            eventType: ev.eventType as ManualEventType,
            startsAt: ev.startsAt,
            endsAt: ev.endsAt,
            allDay: ev.allDay,
            visibility: ev.visibility,
            attendeeIds: ev.attendees?.map((a) => a.userId) || [],
            recurrenceRule: ev.recurrenceRule,
          });
        }}
        onCopyLink={(ev) => {
          navigator.clipboard.writeText(`${window.location.origin}/internal/agenda?event=${ev.id}`);
          toast({ title: 'Link copiado' });
        }}
        onDelete={(ev) => deleteEventMutation.mutate(ev.id)}
        onNavigateToSource={(ev) => {
          if (!ev.relatedEntity) return;
          const routes: Record<string, string> = {
            project: `/internal/projects/${ev.relatedEntity.id}`,
            stage: `/internal/projects?stage=${ev.relatedEntity.id}`,
            installment: `/internal/projects/${ev.relatedEntity.id}/financial`,
            call: `/client/calls`,
            approval: `/internal/projects/${ev.relatedEntity.id}`,
          };
          const target = routes[ev.relatedEntity.type];
          if (target) window.location.href = target;
        }}
      />

      <NewEventDialog
        open={newEventDialog.open}
        onOpenChange={(open) => setNewEventDialog((prev) => ({ ...prev, open }))}
        defaultStart={newEventDialog.defaultStart}
        editEvent={newEventDialog.editEvent}
        onSave={(payload) => {
          if (newEventDialog.editEvent) {
            updateEventMutation.mutate({ ...payload, id: newEventDialog.editEvent.id });
          } else {
            createEventMutation.mutate(payload);
          }
        }}
        isSaving={createEventMutation.isPending || updateEventMutation.isPending}
      />
    </div>
  );
}

/* ═══ Sub-components ═══ */

function ViewSwitcher({ value, onChange }: { value: CalendarViewMode; onChange: (v: CalendarViewMode) => void }) {
  const options: Array<{ value: CalendarViewMode; label: string; icon: typeof CalendarIcon }> = [
    { value: 'week', label: 'Semana', icon: CalendarDays },
    { value: 'month', label: 'Mês', icon: CalendarIcon },
    { value: 'agenda', label: 'Lista', icon: List },
  ];

  return (
    <div className={cn(
      'inline-flex items-center gap-0.5 p-1 h-9',
      'bg-muted/60 dark:bg-muted/40',
      'rounded-lg border border-border/60',
    )}>
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              'flex items-center gap-1.5 h-7 px-3.5 rounded-md',
              'text-[12px] font-medium transition-all duration-150',
              active
                ? 'bg-card text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
            aria-pressed={active}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function FilterSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.14em] font-semibold text-muted-foreground/60 mb-3">
        {label}
      </div>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function FilterToggle({ type, checked, onChange }: { type: EventType; checked: boolean; onChange: () => void }) {
  const token = EVENT_TYPE_TOKENS[type];
  const Icon = token.icon;

  return (
    <button
      type="button"
      onClick={onChange}
      className={cn(
        'group w-full flex items-center gap-2.5 px-2 py-2 rounded-md',
        'text-[12.5px] transition-colors duration-150',
        'hover:bg-muted/60',
        !checked && 'opacity-45'
      )}
      aria-pressed={checked}
    >
      {/* Neutral checkbox */}
      <span
        className={cn(
          'flex items-center justify-center h-[14px] w-[14px] shrink-0 rounded-[3px]',
          'border transition-all duration-150',
          checked
            ? 'bg-foreground/85 border-foreground/85 dark:bg-foreground dark:border-foreground'
            : 'bg-transparent border-border group-hover:border-foreground/40'
        )}
      >
        {checked && (
          <svg
            className="h-2.5 w-2.5 text-background"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 6.5L5 9.5L10 3" />
          </svg>
        )}
      </span>

      {/* Color swatch */}
      <span
        className={cn('h-2 w-2 rounded-full shrink-0', token.accentClass)}
        aria-hidden="true"
      />

      {/* Icon */}
      <Icon className="h-3 w-3 text-muted-foreground/70 shrink-0" />

      {/* Label */}
      <span className="text-foreground/90 truncate">{token.label}</span>
    </button>
  );
}
