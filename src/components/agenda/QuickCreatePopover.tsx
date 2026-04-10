import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { X, ChevronRight } from 'lucide-react';
import {
  ManualEventType,
  EVENT_TYPE_TOKENS,
  CREATABLE_EVENT_TYPES,
  DEFAULT_EVENT_DURATION_MINUTES,
} from './types';
import { format, addMinutes } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface QuickCreatePopoverProps {
  open: boolean;
  anchor: HTMLElement | null;
  defaultStart: Date;
  defaultDuration?: number;
  onClose: () => void;
  onSave: (payload: {
    title: string;
    eventType: ManualEventType;
    startsAt: Date;
    endsAt: Date;
  }) => void;
  onExpand: (payload: {
    title: string;
    eventType: ManualEventType;
    startsAt: Date;
    endsAt: Date;
  }) => void;
}

const POPOVER_WIDTH = 320;
const POPOVER_GAP = 8;
const POPOVER_ESTIMATED_HEIGHT = 340;

export function QuickCreatePopover({
  open,
  anchor,
  defaultStart,
  defaultDuration = DEFAULT_EVENT_DURATION_MINUTES,
  onClose,
  onSave,
  onExpand,
}: QuickCreatePopoverProps) {
  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState<ManualEventType>('meeting');
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTitle('');
      setEventType('meeting');
      const id = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(id);
    }
  }, [open]);

  useEffect(() => {
    if (!open || !anchor) {
      setPosition(null);
      return;
    }

    const rect = anchor.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let left = rect.right + POPOVER_GAP;
    if (left + POPOVER_WIDTH > viewportWidth - 16) {
      left = rect.left - POPOVER_WIDTH - POPOVER_GAP;
    }
    if (left < 16) left = 16;

    let top = rect.top;
    if (top + POPOVER_ESTIMATED_HEIGHT > viewportHeight - 16) {
      top = viewportHeight - POPOVER_ESTIMATED_HEIGHT - 16;
    }
    if (top < 16) top = 16;

    setPosition({ top, left });
  }, [open, anchor]);

  useEffect(() => {
    if (!open) return;

    const handleMouseDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const timeoutId = setTimeout(() => {
      document.addEventListener('mousedown', handleMouseDown);
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [open, onClose]);

  const endsAt = addMinutes(defaultStart, defaultDuration);

  const buildPayload = () => ({
    title: title.trim(),
    eventType,
    startsAt: defaultStart,
    endsAt,
  });

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSave(buildPayload());
    onClose();
  };

  const handleExpand = () => {
    onExpand(buildPayload());
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  if (!position) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          initial={{ opacity: 0, scale: 0.96, y: 4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.1 } }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="fixed z-50 bg-card border border-border rounded-[6px] shadow-lg"
          style={{
            top: position.top,
            left: position.left,
            width: POPOVER_WIDTH,
          }}
          onKeyDown={handleKeyDown}
          role="dialog"
          aria-label="Criar novo evento"
        >
          <div className="flex items-center justify-between px-3 py-2 border-b border-border/50">
            <span className="text-[11px] uppercase tracking-[0.08em] font-semibold text-muted-foreground/60">
              Novo evento
            </span>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Fechar"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="p-3 space-y-3">
            <div>
              <Input
                ref={inputRef}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Título do evento"
                className="h-9 text-[13px]"
                aria-label="Título do evento"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground/60">
                Horário
              </Label>
              <div className="text-[12px] tabular-nums text-foreground">
                {format(defaultStart, "EEEE, d 'de' MMMM", { locale: ptBR })}
              </div>
              <div className="text-[12px] tabular-nums text-muted-foreground">
                {format(defaultStart, 'HH:mm')}
                {' – '}
                {format(endsAt, 'HH:mm')}
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground/60">
                Tipo
              </Label>
              <Select
                value={eventType}
                onValueChange={(v) => setEventType(v as ManualEventType)}
              >
                <SelectTrigger className="h-9 text-[13px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CREATABLE_EVENT_TYPES.map((key) => {
                    const token = EVENT_TYPE_TOKENS[key];
                    const Icon = token.icon;
                    return (
                      <SelectItem key={key} value={key}>
                        <span className="flex items-center gap-2">
                          <Icon className="h-3.5 w-3.5" />
                          {token.label}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between px-3 py-2 border-t border-border/50 bg-muted/30 rounded-b-md">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-[11px]"
              onClick={handleExpand}
            >
              Mais opções
              <ChevronRight className="h-3 w-3 ml-1" />
            </Button>
            <Button
              size="sm"
              className="h-7 text-[11px] px-3"
              disabled={!title.trim()}
              onClick={handleSubmit}
            >
              Salvar
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
