import { useState, useMemo, useCallback } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, Plus, Filter as FilterIcon,
  Calendar as CalendarIcon, CalendarDays, List, Search,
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

  const typeOptions: EventType[] = [
    'meeting', 'site_visit', 'internal_task', 'focus_block',
    'training', 'time_off', 'deadline', 'call', 'approval',
  ];

  const activeFilterCount = hiddenTypes.size;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Toolbar – Google Calendar style ── */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="sticky top-0 z-30 bg-card border-b border-border"
      >
        <div className="flex items-center justify-between gap-3 px-4 md:px-6 h-14">
          {/* Left: navigation */}
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={goToToday}
              className="h-8 px-3 text-[12px] font-semibold border-border bg-card hover:bg-secondary"
            >
              Hoje
            </Button>

            <div className="flex items-center ml-1">
              <button
                onClick={goPrevious}
                className="h-8 w-8 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                aria-label="Período anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={goNext}
                className="h-8 w-8 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                aria-label="Próximo período"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <h1 className="ml-2 text-[17px] font-semibold text-foreground capitalize select-none">
              {periodLabel}
            </h1>
          </div>

          {/* Right: view switcher + create */}
          <div className="flex items-center gap-2">
            <ViewSwitcher value={viewMode} onChange={setViewMode} />
            <Button
              size="sm"
              onClick={() => setNewEventDialog({ open: true, defaultStart: new Date() })}
              className="h-8 gap-1.5 px-3"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline text-[12px]">Novo evento</span>
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ── Body ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── Filter sidebar ── */}
        {!isMobile && (
          <aside className="w-[220px] shrink-0 border-r border-border bg-card flex flex-col">
            {/* Mini calendar placeholder area */}
            <div className="p-4 pb-2">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] uppercase tracking-[0.1em] font-bold text-muted-foreground/50">
                  Filtros
                </span>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setHiddenTypes(new Set())}
                    className="text-[10px] text-primary hover:text-primary/80 transition-colors font-medium"
                  >
                    Limpar
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-3 pb-4">
              <div className="space-y-0.5">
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
                        'group w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[12px] transition-all',
                        'hover:bg-secondary',
                        hidden && 'opacity-35'
                      )}
                    >
                      {/* Checkbox-style indicator */}
                      <div
                        className={cn(
                          'h-3.5 w-3.5 rounded-[3px] border-2 flex items-center justify-center transition-all shrink-0',
                          hidden
                            ? 'border-muted-foreground/30 bg-transparent'
                            : 'border-transparent',
                        )}
                        style={!hidden ? {
                          backgroundColor: `hsl(var(--chart-${
                            type === 'meeting' || type === 'call' ? '1'
                            : type === 'site_visit' ? '2'
                            : type === 'training' ? '3'
                            : type === 'approval' ? '4'
                            : type === 'deadline' ? '5'
                            : ''
                          }))`,
                          ...(!['meeting', 'call', 'site_visit', 'training', 'approval', 'deadline'].includes(type) && {
                            backgroundColor: 'hsl(var(--muted-foreground))',
                            opacity: 0.6,
                          }),
                        } : undefined}
                      >
                        {!hidden && (
                          <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                            <path d="M1.5 4L3 5.5L6.5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </div>
                      <span className={cn(
                        'text-foreground transition-colors',
                        hidden && 'text-muted-foreground'
                      )}>
                        {token.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        )}

        {/* ── Main view ── */}
        <main className="flex-1 overflow-hidden bg-background">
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

function ViewSwitcher({ value, onChange }: { value: CalendarViewMode; onChange: (v: CalendarViewMode) => void }) {
  const options: Array<{ value: CalendarViewMode; label: string; icon: typeof CalendarIcon }> = [
    { value: 'week', label: 'Semana', icon: CalendarDays },
    { value: 'month', label: 'Mês', icon: CalendarIcon },
    { value: 'agenda', label: 'Lista', icon: List },
  ];

  return (
    <div className="inline-flex items-center p-0.5 bg-secondary rounded-lg border border-border">
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              'flex items-center gap-1.5 h-7 px-3 rounded-md text-[12px] font-medium transition-all',
              active
                ? 'bg-card text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
            aria-pressed={active}
          >
            <Icon className="h-3 w-3" />
            <span className="hidden sm:inline">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
