import { useState } from 'react';
import type { TimelineEntry, TimelineEntryType } from '@/types';
import { getUpdateComments } from '@/stores/projectStore';
import { getTeamMember } from '@/stores/teamStore';
import { getStoreClients } from '@/stores/clientStore';
import { MessageSquare, Eye, EyeOff, Layers, FileText, Phone, CheckSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface UpdateTimelineProps {
  entries: TimelineEntry[];
  showVisibility?: boolean;
  className?: string;
}

const typeConfig: Record<TimelineEntryType, { icon: typeof MessageSquare; label: string }> = {
  update: { icon: MessageSquare, label: 'Atualizações' },
  stage_change: { icon: Layers, label: 'Etapas' },
  document: { icon: FileText, label: 'Documentos' },
  call: { icon: Phone, label: 'Chamadas' },
  checklist: { icon: CheckSquare, label: 'Checklist' },
};

const typeLabelsShort: Record<TimelineEntryType, string> = {
  update: 'Atualização',
  stage_change: 'Etapa',
  document: 'Documento',
  call: 'Chamada',
  checklist: 'Checklist',
};

function resolvePersonName(id: string): string {
  const member = getTeamMember(id);
  if (member) return member.name;
   const client = getStoreClients().find(c => c.id === id);
   if (client) return client.name;
  return 'Equipe';
}

type FilterValue = 'all' | TimelineEntryType;

export function UpdateTimeline({ entries, showVisibility = false, className }: UpdateTimelineProps) {
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');

  if (!entries.length) {
    return (
      <div className={cn('text-center py-12 text-muted-foreground text-sm', className)}>
        Nenhuma atualização ainda.
      </div>
    );
  }

  const counts: Record<string, number> = { all: entries.length };
  for (const e of entries) {
    counts[e.type] = (counts[e.type] || 0) + 1;
  }

  const filtered = activeFilter === 'all' ? entries : entries.filter(e => e.type === activeFilter);

  const filters: { value: FilterValue; label: string; icon?: typeof MessageSquare }[] = [
    { value: 'all', label: 'Todas' },
    ...Object.entries(typeConfig).map(([key, cfg]) => ({
      value: key as FilterValue,
      label: cfg.label,
      icon: cfg.icon,
    })),
  ];

  return (
    <div className={cn('space-y-0', className)}>
      {/* Filter bar */}
      <div className="flex flex-wrap gap-1.5 mb-5">
        {filters.map((f) => {
          const count = counts[f.value] || 0;
          if (f.value !== 'all' && count === 0) return null;
          const isActive = activeFilter === f.value;
          const Icon = f.icon;
          return (
            <button
              key={f.value}
              onClick={() => setActiveFilter(f.value)}
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              )}
            >
              {Icon && <Icon className="h-3 w-3" />}
              {f.label}
              <span className={cn('font-mono-data', isActive ? 'text-primary/70' : 'text-muted-foreground/70')}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm">Nenhum item deste tipo.</div>
      ) : (
        filtered.map((entry, i) => {
          const author = resolvePersonName(entry.authorId);
          const comments = entry.metadata?.updateId ? getUpdateComments(entry.metadata.updateId) : [];
          const isLast = i === filtered.length - 1;
          const config = typeConfig[entry.type];
          const Icon = config.icon;

          return (
            <div key={entry.id} className="relative flex gap-4">
              {/* Timeline line */}
              <div className="flex flex-col items-center">
                <div className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center mt-0.5 shrink-0',
                  entry.type === 'stage_change' ? 'bg-primary/15' :
                  entry.type === 'checklist' ? 'bg-status-active/15' : 'bg-muted'
                )}>
                  <Icon className={cn(
                    'h-3.5 w-3.5',
                    entry.type === 'stage_change' ? 'text-primary' :
                    entry.type === 'checklist' ? 'text-status-active' : 'text-muted-foreground'
                  )} />
                </div>
                {!isLast && <div className="w-px flex-1 bg-border" />}
              </div>

              {/* Content */}
              <div className={cn('pb-6 flex-1 min-w-0', isLast && 'pb-0')}>
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium shrink-0">{typeLabelsShort[entry.type]}</span>
                    <h4 className="text-sm font-medium text-foreground truncate">{entry.title}</h4>
                  </div>
                  {showVisibility && (
                    <span className={cn(
                      'shrink-0 flex items-center gap-1 text-xs',
                      entry.isClientVisible ? 'text-status-active' : 'text-muted-foreground'
                    )}>
                      {entry.isClientVisible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {entry.isClientVisible ? 'Visível' : 'Interno'}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-2">{entry.content}</p>

                {/* Call metadata */}
                {entry.type === 'call' && entry.metadata?.attendees && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                    <span className="font-medium">Participantes:</span>
                    <span>{entry.metadata.attendees.map(resolvePersonName).join(', ')}</span>
                    {entry.metadata.callDuration && (
                      <span className="font-mono-data">· {entry.metadata.callDuration}min</span>
                    )}
                  </div>
                )}

                {/* Document metadata */}
                {entry.type === 'document' && entry.metadata?.fileSize && (
                  <span className="text-xs text-muted-foreground font-mono-data">{entry.metadata.fileSize}</span>
                )}

                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{author}</span>
                  <span>·</span>
                  <span className="font-mono-data">
                    {format(new Date(entry.createdAt), "dd MMM yyyy 'às' HH:mm", { locale: ptBR })}
                  </span>
                  {comments.length > 0 && (
                    <>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="h-3 w-3" />
                        {comments.length}
                      </span>
                    </>
                  )}
                </div>

                {/* Comments */}
                {comments.length > 0 && (
                  <div className="mt-3 space-y-2 pl-3 border-l-2 border-border">
                    {comments.map((comment) => (
                      <div key={comment.id}>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs font-medium text-foreground">{comment.authorName}</span>
                          <span className="text-xs text-muted-foreground font-mono-data">
                            {format(new Date(comment.createdAt), "dd/MM HH:mm")}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{comment.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}