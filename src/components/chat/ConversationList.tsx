import { useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ConversationItem } from './ConversationItem';
import { ChatConversation } from '@/hooks/useChatData';
import { Search, PenLine, Loader2, MessageSquare, X } from 'lucide-react';

type Filter = 'all' | 'unread' | 'mentions' | 'groups';

interface ConversationListProps {
  conversations: ChatConversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNewConversation: () => void;
  currentUserId: string;
  loading?: boolean;
  onlineUsers?: Set<string>;
}

export function ConversationList({ conversations, activeId, onSelect, onNewConversation, currentUserId, loading, onlineUsers }: ConversationListProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = conversations.filter((c) => {
    if (search && !(c.name || '').toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'unread') return c.unreadCount > 0;
    if (filter === 'mentions') return (c.mentionCount || 0) > 0;
    if (filter === 'groups') return c.type === 'group' || c.type === 'channel';
    return true;
  });

  const pinned = filtered.filter((c) => c.isPinned);
  const unpinned = filtered.filter((c) => !c.isPinned);

  const totalUnread = conversations.reduce((s, c) => s + c.unreadCount, 0);
  const totalMentions = conversations.reduce((s, c) => s + (c.mentionCount || 0), 0);

  const filters: { key: Filter; label: string; count?: number; tone?: 'destructive' | 'warning' }[] = [
    { key: 'all', label: 'Todas' },
    { key: 'unread', label: 'Não lidas', count: totalUnread || undefined, tone: 'destructive' },
    { key: 'mentions', label: 'Menções', count: totalMentions || undefined, tone: 'warning' },
    { key: 'groups', label: 'Grupos' },
  ];

  return (
    <div className="w-full flex flex-col h-full bg-black-haze-200 dark:bg-black-haze-900" style={{ borderRight: '1px solid hsl(var(--border))' }}>
      {/* Header */}
      <div className="px-4 pt-4 pb-1">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[17px] font-semibold text-foreground tracking-tight">Mensagens</h2>
            {totalUnread > 0 && (
              <span className="font-mono-data text-[10px] font-semibold text-destructive-foreground bg-destructive rounded-[6px] min-w-[18px] h-[18px] flex items-center justify-center px-1">
                {totalUnread > 99 ? '99+' : totalUnread}
              </span>
            )}
          </div>
          <button
            onClick={onNewConversation}
            className="h-7 w-7 rounded-[6px] flex items-center justify-center transition-colors text-muted-foreground hover:text-foreground hover:bg-muted"
            title="Nova conversa"
          >
            <PenLine className="h-4 w-4" />
          </button>
        </div>

        {/* Filter segmented */}
        <div className="flex items-center gap-0.5 mb-2.5 p-0.5 rounded-[6px] bg-muted/50 border border-border">
          {filters.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`flex-1 h-6 px-2 rounded-[5px] text-[11.5px] font-medium transition-colors flex items-center justify-center gap-1 whitespace-nowrap ${
                  active
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <span className="truncate">{f.label}</span>
                {f.count && f.count > 0 ? (
                  <span
                    className={`font-mono-data tabular-nums text-[10px] font-semibold leading-none ${
                      active
                        ? f.tone === 'warning' ? 'text-status-warning' : 'text-destructive'
                        : 'text-muted-foreground/70'
                    }`}
                  >
                    {f.count > 99 ? '99+' : f.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative mb-1">
          <Search className="absolute h-3.5 w-3.5 text-muted-foreground" style={{ left: '11px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Buscar conversa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full outline-none text-[13px] bg-white dark:bg-black-haze-900 text-foreground placeholder:text-muted-foreground transition-colors rounded-[6px] border border-border"
            style={{ padding: '7px 32px 7px 30px' }}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 h-5 w-5 rounded-[6px] flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <ScrollArea className="flex-1 overflow-x-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            <span className="text-[12px] text-muted-foreground">Carregando...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
            <div className="h-[52px] w-[52px] rounded-[6px] bg-muted flex items-center justify-center mb-3">
              <MessageSquare className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-[13px] font-medium text-muted-foreground mb-1">
              {search ? 'Nenhum resultado' : 'Nenhuma conversa'}
            </p>
            {search && (
              <p className="text-[11px] text-muted-foreground">Tente buscar por outro termo</p>
            )}
          </div>
        ) : (
          <div className="pb-3 pt-1">
            {pinned.length > 0 && (
              <>
                <div className="flex items-center gap-1.5 px-5 pt-2 pb-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    Fixados
                  </span>
                </div>
                {pinned.map((c) => (
                  <ConversationItem key={c.id} conversation={c} isActive={activeId === c.id} onClick={() => onSelect(c.id)} currentUserId={currentUserId} onlineUsers={onlineUsers} />
                ))}
              </>
            )}

            {unpinned.length > 0 && (
              <>
                {pinned.length > 0 && (
                  <div className="flex items-center gap-1.5 px-5 pt-3 pb-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                      Recentes
                    </span>
                  </div>
                )}
                {unpinned.map((c) => (
                  <ConversationItem key={c.id} conversation={c} isActive={activeId === c.id} onClick={() => onSelect(c.id)} currentUserId={currentUserId} onlineUsers={onlineUsers} />
                ))}
              </>
            )}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
