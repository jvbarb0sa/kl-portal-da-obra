import { useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ConversationItem } from './ConversationItem';
import { ChatConversation } from '@/hooks/useChatData';
import { MagnifyingGlass, NotePencil, SpinnerGap } from '@phosphor-icons/react';

type Filter = 'all' | 'unread' | 'groups';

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
    if (filter === 'groups') return c.type === 'group' || c.type === 'channel';
    return true;
  });

  const pinned = filtered.filter((c) => c.isPinned);
  const unpinned = filtered.filter((c) => !c.isPinned);

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: 'Todas' },
    { key: 'unread', label: 'Não lidas' },
    { key: 'groups', label: 'Grupos' },
  ];

  return (
    <div className="w-full flex flex-col h-full bg-background" style={{ borderRight: '1px solid hsl(var(--border))' }}>
      {/* Header */}
      <div style={{ padding: '16px 16px 12px' }}>
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-bold text-foreground">Mensagens</h2>
          <button
            onClick={onNewConversation}
            className="h-7 w-7 rounded-lg flex items-center justify-center transition-colors text-muted-foreground hover:text-foreground hover:bg-muted"
            title="Nova conversa"
          >
            <NotePencil className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex gap-1.5" style={{ padding: '0 12px 10px' }}>
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`text-[13px] font-medium transition-colors ${
              filter === f.key
                ? 'bg-foreground text-card'
                : 'bg-muted text-muted-foreground'
            }`}
            style={{
              height: '28px',
              borderRadius: '14px',
              padding: '0 12px',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* MagnifyingGlass */}
      <div style={{ margin: '0 12px 10px', position: 'relative' }}>
        <MagnifyingGlass className="absolute h-4 w-4 text-muted-foreground" style={{ left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
        <input
          type="text"
          placeholder="Buscar"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full outline-none text-[14px] bg-muted text-foreground placeholder:text-muted-foreground"
          style={{
            borderRadius: '10px',
            padding: '8px 12px 8px 34px',
            border: 'none',
          }}
        />
      </div>

      {/* List */}
      <ScrollArea className="flex-1 overflow-x-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <SpinnerGap className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm text-muted-foreground">Nenhuma conversa encontrada</p>
          </div>
        ) : (
          <div className="pb-2">
            {pinned.length > 0 && (
              <>
                <div className="flex items-center gap-1.5 px-5 pt-3 pb-1">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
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
                  <div className="flex items-center gap-1.5 px-5 pt-4 pb-1">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      Conversas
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
