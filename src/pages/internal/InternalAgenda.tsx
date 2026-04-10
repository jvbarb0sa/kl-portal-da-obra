import { useState, useMemo, useCallback } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, Plus, Filter as FilterIcon,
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
      return { rangeStart: startOfMonth(anchorDate), rangeEnd: endOfMonth(anchorDate) };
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

      // Insert attendees if any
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

      // Replace attendees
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

  const typeOptions: EventType[] = [
    'meeting', 'site_visit', 'internal_task', 'focus_block',
    'training', 'time_off', 'deadline', 'call', 'approval',
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="px-5 md:px-7 pt-5 md:pt-7 pb-4 border-b border-border/40 bg-card/30"
      >
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="text-[11px] uppercase tracking-[0.08em] font-semibold text-muted-foreground/60">
              Operacional
            </div>
            <h1 className="mt-1 text-[22px] font-semibold text-foreground">Agenda</h1>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Sua visão unificada de reuniões, visitas, prazos e tarefas.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => setNewEventDialog({ open: true, defaultStart: new Date() })}
            className="gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Novo evento
          </Button>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={goToToday} className="h-8 text-[12px]">
              Hoje
            </Button>
            <div className="flex items-center">
              <button onClick={goPrevious} className="h-8 w-8 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" aria-label="Período anterior">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button onClick={goNext} className="h-8 w-8 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" aria-label="Próximo período">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <h2 className="text-[15px] font-semibold text-foreground capitalize">{periodLabel}</h2>
          </div>
          <ViewSwitcher value={viewMode} onChange={setViewMode} />
        </div>
      </motion.div>

      {/* Body */}
      <div className="flex flex-1 min-h-[calc(100vh-180px)]">
        {/* Filter sidebar */}
        {!isMobile && (
          <aside className="w-[240px] shrink-0 border-r border-border/40 bg-card/20 p-4 space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <FilterIcon className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-[10px] uppercase tracking-[0.08em] font-semibold text-muted-foreground/60">
                  Tipos de evento
                </span>
              </div>
              <div className="space-y-1.5">
                {typeOptions.map((type) => {
                  const token = EVENT_TYPE_TOKENS[type];
                  const Icon = token.icon;
                  const hidden = hiddenTypes.has(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setHiddenTypes((prev) => {
                          const next = new Set(prev);
                          if (next.has(type)) next.delete(type);
                          else next.add(type);
                          return next;
                        });
                      }}
                      className={cn(
                        'w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[12px] transition-all hover:bg-muted',
                        hidden && 'opacity-40'
                      )}
                    >
                      <div className={cn('h-2 w-2 rounded-sm', token.accentClass)} />
                      <Icon className="h-3 w-3 text-muted-foreground" />
                      <span className="text-foreground">{token.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        )}

        {/* Main view */}
        <main className="flex-1 p-4 md:p-5 overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center h-full text-muted-foreground text-[13px]">
              Carregando agenda…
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

      {/* Full event dialog */}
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

function ViewSwitcher({ value, onChange }: { value: CalendarViewMode; onChange: (v: CalendarViewMode) => void }) {
  const options: Array<{ value: CalendarViewMode; label: string; icon: typeof CalendarIcon }> = [
    { value: 'week', label: 'Semana', icon: CalendarDays },
    { value: 'month', label: 'Mês', icon: CalendarIcon },
    { value: 'agenda', label: 'Agenda', icon: List },
  ];

  return (
    <div className="inline-flex items-center gap-0.5 p-0.5 bg-muted/60 rounded-md border border-border/40">
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              'flex items-center gap-1.5 h-7 px-3 rounded text-[12px] font-medium transition-all',
              active ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            )}
            aria-pressed={active}
          >
            <Icon className="h-3 w-3" />
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
