import type { Update } from '@/types';
import { getTeamMember, getUpdateComments } from '@/data/mock';
import { MessageSquare, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface UpdateTimelineProps {
  updates: Update[];
  showVisibility?: boolean;
  className?: string;
}

export function UpdateTimeline({ updates, showVisibility = false, className }: UpdateTimelineProps) {
  if (!updates.length) {
    return (
      <div className={cn('text-center py-12 text-muted-foreground text-sm', className)}>
        Nenhuma atualização ainda.
      </div>
    );
  }

  return (
    <div className={cn('space-y-0', className)}>
      {updates.map((update, i) => {
        const author = getTeamMember(update.authorId);
        const comments = getUpdateComments(update.id);
        const isLast = i === updates.length - 1;

        return (
          <div key={update.id} className="relative flex gap-4">
            {/* Timeline line */}
            <div className="flex flex-col items-center">
              <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
              {!isLast && <div className="w-px flex-1 bg-border" />}
            </div>

            {/* Content */}
            <div className={cn('pb-6 flex-1 min-w-0', isLast && 'pb-0')}>
              <div className="flex items-start justify-between gap-2 mb-1">
                <h4 className="text-sm font-medium text-foreground">{update.title}</h4>
                {showVisibility && (
                  <span className={cn(
                    'shrink-0 flex items-center gap-1 text-xs',
                    update.isClientVisible ? 'text-status-active' : 'text-muted-foreground'
                  )}>
                    {update.isClientVisible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    {update.isClientVisible ? 'Visível' : 'Interno'}
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-2">{update.content}</p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span>{author?.name || 'Equipe'}</span>
                <span>·</span>
                <span className="font-mono-data">
                  {format(new Date(update.createdAt), "dd MMM yyyy 'às' HH:mm", { locale: ptBR })}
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
