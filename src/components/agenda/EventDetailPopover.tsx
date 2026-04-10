import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  X, MapPin, Clock, Users as UsersIcon, Pencil, Copy,
  Link as LinkIcon, Trash2, ExternalLink, Repeat,
} from 'lucide-react';
import {
  CalendarEvent, EVENT_TYPE_TOKENS, isEditableEvent, isRecurringEvent,
} from './types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface EventDetailPopoverProps {
  open: boolean;
  event: CalendarEvent | null;
  anchor: HTMLElement | null;
  onClose: () => void;
  onEdit: (event: CalendarEvent) => void;
  onDuplicate: (event: CalendarEvent) => void;
  onCopyLink: (event: CalendarEvent) => void;
  onDelete: (event: CalendarEvent) => void;
  onNavigateToSource: (event: CalendarEvent) => void;
}

const POPOVER_WIDTH = 360;
const POPOVER_GAP = 8;
const POPOVER_ESTIMATED_HEIGHT = 400;

export function EventDetailPopover({
  open, event, anchor, onClose, onEdit, onDuplicate, onCopyLink, onDelete, onNavigateToSource,
}: EventDetailPopoverProps) {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !anchor) { setPosition(null); return; }
    const rect = anchor.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = rect.right + POPOVER_GAP;
    if (left + POPOVER_WIDTH > vw - 16) left = rect.left - POPOVER_WIDTH - POPOVER_GAP;
    if (left < 16) left = 16;
    let top = rect.top;
    if (top + POPOVER_ESTIMATED_HEIGHT > vh - 16) top = vh - POPOVER_ESTIMATED_HEIGHT - 16;
    if (top < 16) top = 16;
    setPosition({ top, left });
  }, [open, anchor]);

  useEffect(() => {
    if (!open) return;
    const handleMouseDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) onClose();
    };
    const handleKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    const timeoutId = setTimeout(() => {
      document.addEventListener('mousedown', handleMouseDown);
      document.addEventListener('keydown', handleKeyDown);
    }, 0);
    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!event || !position) return null;

  const token = EVENT_TYPE_TOKENS[event.eventType];
  const Icon = token.icon;
  const editable = isEditableEvent(event);
  const recurring = isRecurringEvent(event);

  const sameDay = event.startsAt.toDateString() === event.endsAt.toDateString();
  const formattedTime = sameDay
    ? `${format(event.startsAt, "EEEE, d 'de' MMMM", { locale: ptBR })}, ${format(event.startsAt, 'HH:mm')} – ${format(event.endsAt, 'HH:mm')}`
    : `${format(event.startsAt, "d MMM HH:mm", { locale: ptBR })} – ${format(event.endsAt, "d MMM HH:mm", { locale: ptBR })}`;

  const translateEntityType = (type: string) => {
    const map: Record<string, string> = { project: 'Projetos', stage: 'Etapas', installment: 'Parcelas', call: 'Chamadas', approval: 'Aprovações' };
    return map[type] || type;
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          initial={{ opacity: 0, scale: 0.96, y: 4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.1 } }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="fixed z-50 bg-card border border-border rounded-[6px] shadow-lg overflow-hidden"
          style={{ top: position.top, left: position.left, width: POPOVER_WIDTH }}
          role="dialog"
          aria-labelledby="event-detail-title"
        >
          <div className={cn('relative px-4 pt-3 pb-2 border-b border-border/50', token.bgClass)}>
            <div className={cn('absolute left-0 top-0 bottom-0 w-[3px]', token.accentClass)} aria-hidden="true" />
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Icon className={cn('h-3 w-3 shrink-0', token.textClass)} />
                <span className={cn('text-[10px] uppercase tracking-[0.08em] font-semibold truncate', token.textClass)}>
                  {token.label}
                </span>
                {recurring && <Repeat className="h-3 w-3 text-muted-foreground/70 shrink-0" />}
              </div>
              <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors shrink-0" aria-label="Fechar">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <h3 id="event-detail-title" className="mt-1.5 text-[15px] font-semibold text-foreground leading-snug">
              {event.title}
            </h3>
          </div>

          <div className="px-4 py-3 space-y-2.5">
            <div className="flex items-start gap-2.5 text-[12px]">
              <Clock className="h-3.5 w-3.5 mt-0.5 shrink-0 text-muted-foreground" />
              <span className="tabular-nums text-foreground">{formattedTime}</span>
            </div>
            {event.location && (
              <div className="flex items-start gap-2.5 text-[12px]">
                <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-muted-foreground" />
                <span className="text-foreground">{event.location}</span>
              </div>
            )}
            {event.attendees && event.attendees.length > 0 && (
              <div className="flex items-start gap-2.5 text-[12px]">
                <UsersIcon className="h-3.5 w-3.5 mt-0.5 shrink-0 text-muted-foreground" />
                <span className="text-foreground">
                  {event.attendees.length} {event.attendees.length === 1 ? 'participante' : 'participantes'}
                </span>
              </div>
            )}
            {event.description && (
              <div className="pt-1 text-[12px] text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {event.description}
              </div>
            )}
            {!editable && event.relatedEntity && (
              <div className="mt-2 rounded-md bg-muted/50 border border-border/50 px-2.5 py-2 text-[11px] text-muted-foreground flex items-start gap-2">
                <LinkIcon className="h-3 w-3 mt-0.5 shrink-0" />
                <span>
                  Este evento vive no módulo de{' '}
                  <span className="font-semibold text-foreground">{translateEntityType(event.relatedEntity.type)}</span>.
                  Alterações devem ser feitas lá.
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-1 px-3 py-2 border-t border-border/50 bg-muted/30">
            {editable ? (
              <>
                <div className="flex items-center gap-0.5">
                  <IconAction icon={Pencil} label="Editar" onClick={() => { onEdit(event); onClose(); }} />
                  <IconAction icon={Copy} label="Duplicar" onClick={() => { onDuplicate(event); onClose(); }} />
                  <IconAction icon={LinkIcon} label="Copiar link" onClick={() => onCopyLink(event)} />
                </div>
                <IconAction icon={Trash2} label="Excluir" destructive onClick={() => { onDelete(event); onClose(); }} />
              </>
            ) : (
              <>
                <div />
                <Button size="sm" variant="default" className="h-7 text-[11px]" onClick={() => { onNavigateToSource(event); onClose(); }}>
                  <ExternalLink className="h-3 w-3 mr-1.5" />
                  Ir para origem
                </Button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

function IconAction({ icon: Icon, label, onClick, destructive }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  destructive?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        'h-7 w-7 flex items-center justify-center rounded-md transition-colors',
        'text-muted-foreground hover:text-foreground hover:bg-muted',
        destructive && 'hover:text-[hsl(var(--status-error))] hover:bg-[hsl(var(--status-error)/0.1)]'
      )}
    >
      <Icon className="h-3.5 w-3.5" />
    </button>
  );
}
