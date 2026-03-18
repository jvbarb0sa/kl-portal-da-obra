import type { TimelineEntry } from '@/types';
import { getTeamMember, getUpdateComments, clients } from '@/data/mock';
import { MessageSquare, Eye, EyeOff, Layers, FileText, Phone, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface UpdateTimelineProps {
  entries: TimelineEntry[];
  showVisibility?: boolean;
  className?: string;
}

const typeConfig: Record<TimelineEntry['type'], { icon: typeof MessageSquare; label: string }> = {
  update: { icon: MessageSquare, label: 'Atualização' },
  stage_change: { icon: Layers, label: 'Etapa' },
  document: { icon: FileText, label: 'Documento' },
  call: { icon: Phone, label: 'Chamada' },
};

function resolvePersonName(id: string): string {
  const member = getTeamMember(id);
  if (member) return member.name;
  const client = clients.find(c => c.id === id);
  if (client) return client.name;
  return 'Equipe';
}

export function UpdateTimeline({ entries, showVisibility = false, className }: UpdateTimelineProps) {
  if (!entries.length) {
    return (
      <div className={cn('text-center py-12 text-muted-foreground text-sm', className)}>
        Nenhuma atualização ainda.
      </div>
    );
  }

  return (
    <div className={cn('space-y-0', className)}>
      {entries.map((entry, i) => {
        const author = resolvePersonName(entry.authorId);
        const comments = entry.metadata?.updateId ? getUpdateComments(entry.metadata.updateId) : [];
        const isLast = i === entries.length - 1;
        const config = typeConfig[entry.type];
        const Icon = config.icon;

        return (
          <div key={entry.id} className="relative flex gap-4">
            {/* Timeline line */}
            <div className="flex flex-col items-center">
              <div className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center mt-0.5 shrink-0',
                entry.type === 'stage_change' ? 'bg-primary/15' : 'bg-muted'
              )}>
                <Icon className={cn(
                  'h-3.5 w-3.5',
                  entry.type === 'stage_change' ? 'text-primary' : 'text-muted-foreground'
                )} />
              </div>
              {!isLast && <div className="w-px flex-1 bg-border" />}
            </div>

            {/* Content */}
            <div className={cn('pb-6 flex-1 min-w-0', isLast && 'pb-0')}>
              <div className="flex items-start justify-between gap-2 mb-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium shrink-0">{config.label}</span>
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
      })}
    </div>
  );
}
