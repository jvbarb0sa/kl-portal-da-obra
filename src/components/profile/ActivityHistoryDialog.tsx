import { useState } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { CaretRight, ClockCounterClockwise, Funnel, MagnifyingGlass, X } from '@phosphor-icons/react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';

export interface ActivityLogItem {
  id: string;
  action: string;
  project: string;
  time: string;
  icon: PhosphorIcon;
  iconBg: string;
  iconColor: string;
  category?: string;
}

interface ActivityHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activities: ActivityLogItem[];
}

const categoryFilters = [
  { value: 'all', label: 'Todas' },
  { value: 'aprovação', label: 'Aprovações' },
  { value: 'comentário', label: 'Comentários' },
  { value: 'documento', label: 'Documentos' },
  { value: 'status', label: 'Atualizações' },
  { value: 'visualização', label: 'Visualizações' },
];

function inferCategory(action: string): string {
  const lower = action.toLowerCase();
  if (lower.includes('aprovou') || lower.includes('aprovação')) return 'aprovação';
  if (lower.includes('comentou') || lower.includes('comentário')) return 'comentário';
  if (lower.includes('documento') || lower.includes('baixou') || lower.includes('enviou')) return 'documento';
  if (lower.includes('atualizou') || lower.includes('status') || lower.includes('risco') || lower.includes('sinalizou')) return 'status';
  if (lower.includes('visualizou') || lower.includes('acessou') || lower.includes('cronograma')) return 'visualização';
  return 'other';
}

/** Group activities by date label (Hoje, Ontem, or the date string) */
function groupByDate(items: ActivityLogItem[]): { label: string; items: ActivityLogItem[] }[] {
  const groups: Record<string, ActivityLogItem[]> = {};
  const order: string[] = [];

  for (const item of items) {
    const commaIdx = item.time.indexOf(',');
    const dateLabel = commaIdx > -1 ? item.time.slice(0, commaIdx).trim() : item.time.split(',')[0].trim();
    if (!groups[dateLabel]) {
      groups[dateLabel] = [];
      order.push(dateLabel);
    }
    groups[dateLabel].push(item);
  }

  return order.map(label => ({ label, items: groups[label] }));
}

export function ActivityHistoryDialog({ open, onOpenChange, activities }: ActivityHistoryDialogProps) {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const enriched = activities.map(a => ({ ...a, category: a.category || inferCategory(a.action) }));

  const filtered = enriched.filter(a => {
    if (activeFilter !== 'all' && a.category !== activeFilter) return false;
    if (search && !a.action.toLowerCase().includes(search.toLowerCase()) && !a.project.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const groups = groupByDate(filtered);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="p-0 gap-0 overflow-hidden"
        style={{
          maxWidth: 560,
          borderRadius: 16,
          border: '1px solid #e2e8f0',
          background: '#ffffff',
        }}
      >
        {/* Header */}
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid #f1f5f9' }}>
          <DialogHeader>
            <DialogTitle
              className="flex items-center gap-2"
              style={{ fontSize: 16, fontWeight: 700, color: '#0d1829', letterSpacing: '-0.2px' }}
            >
              <ClockCounterClockwise className="h-4.5 w-4.5" style={{ color: '#e8472a' }} />
              Histórico de atividades
            </DialogTitle>
          </DialogHeader>

          {/* MagnifyingGlass */}
          <div
            className="flex items-center gap-2 mt-3"
            style={{
              background: '#f4f6f9',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              padding: '8px 12px',
            }}
          >
            <MagnifyingGlass className="h-3.5 w-3.5 shrink-0" style={{ color: '#a0aec0' }} />
            <input
              type="text"
              placeholder="Buscar atividade ou projeto..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none placeholder:text-[#a0aec0]"
              style={{ fontSize: 13, color: '#0d1829' }}
            />
            {search && (
              <button onClick={() => setSearch('')} className="shrink-0">
                <X className="h-3.5 w-3.5" style={{ color: '#a0aec0' }} />
              </button>
            )}
          </div>

          {/* Funnel chips */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {categoryFilters.map(f => {
              const count = f.value === 'all'
                ? enriched.length
                : enriched.filter(a => a.category === f.value).length;
              if (f.value !== 'all' && count === 0) return null;
              const isActive = activeFilter === f.value;
              return (
                <button
                  key={f.value}
                  onClick={() => setActiveFilter(f.value)}
                  className="transition-colors duration-100"
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: 600,
                    background: isActive ? '#0f1f3d' : '#f4f6f9',
                    color: isActive ? '#ffffff' : '#718096',
                    border: isActive ? 'none' : '1px solid #e2e8f0',
                    cursor: 'pointer',
                  }}
                >
                  {f.label}
                  <span style={{ marginLeft: 4, opacity: 0.7, fontWeight: 500 }}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Activity list */}
        <ScrollArea className="max-h-[60vh]">
          <div style={{ padding: '4px 0' }}>
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-2">
                <Funnel className="h-8 w-8" style={{ color: '#e2e8f0' }} />
                <p style={{ fontSize: 13, color: '#a0aec0' }}>Nenhuma atividade encontrada.</p>
              </div>
            ) : (
              groups.map((group, gi) => (
                <div key={group.label}>
                  {/* Date separator */}
                  <div
                    className="sticky top-0 z-10"
                    style={{
                      padding: '8px 24px 6px',
                      fontSize: 11,
                      fontWeight: 700,
                      color: '#a0aec0',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      background: '#ffffff',
                    }}
                  >
                    {group.label}
                  </div>

                  {group.items.map((a, i) => {
                    const isLast = gi === groups.length - 1 && i === group.items.length - 1;
                    const timeOnly = a.time.includes(',') ? a.time.split(',').pop()?.trim() : a.time;
                    const Icon = a.icon;

                    return (
                      <div
                        key={a.id}
                        className="relative flex items-start gap-3 transition-colors duration-100 hover:bg-[#f9fafb] cursor-default"
                        style={{ padding: '12px 24px' }}
                      >
                        {/* Connector line */}
                        {!isLast && (
                          <div
                            className="absolute"
                            style={{
                              left: 39,
                              top: 44,
                              bottom: -4,
                              width: 1,
                              background: '#f1f5f9',
                            }}
                          />
                        )}

                        {/* Icon */}
                        <div
                          className="shrink-0 flex items-center justify-center"
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 8,
                            background: a.iconBg,
                          }}
                        >
                          <Icon className="h-4 w-4" style={{ color: a.iconColor }} />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <p style={{ fontSize: 13, fontWeight: 600, color: '#0d1829' }}>
                            {a.action}
                          </p>
                          <p style={{ fontSize: 12, color: '#a0aec0', marginTop: 2 }}>
                            {a.project} · {timeOnly}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div
          className="flex items-center justify-between"
          style={{
            padding: '12px 24px',
            borderTop: '1px solid #f1f5f9',
            background: '#fafbfc',
          }}
        >
          <p style={{ fontSize: 12, color: '#a0aec0' }}>
            {filtered.length} {filtered.length === 1 ? 'atividade' : 'atividades'}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
