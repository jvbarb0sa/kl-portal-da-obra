import { useState } from 'react';
import { Search, SquarePen } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ConversationItem } from './ConversationItem';
import { ChatConversation } from '@/hooks/useChatData';
import { Loader2 } from 'lucide-react';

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
    <div className="w-full md:w-[300px] flex flex-col h-full" style={{ background: '#ffffff', borderRight: '1px solid #e8e8ec' }}>
      {/* Header */}
      <div style={{ padding: '16px 16px 12px' }}>
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-bold" style={{ color: '#0d0d0f' }}>Mensagens</h2>
          <button
            onClick={onNewConversation}
            className="h-7 w-7 rounded-lg flex items-center justify-center transition-colors"
            style={{ color: '#aeaeb2' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#0d0d0f'; e.currentTarget.style.background = '#f5f5f7'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = '#aeaeb2'; e.currentTarget.style.background = 'transparent'; }}
            title="Nova conversa"
          >
            <SquarePen className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex gap-1.5" style={{ padding: '0 12px 10px' }}>
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className="text-[13px] font-medium transition-colors"
            style={{
              height: '28px',
              borderRadius: '14px',
              padding: '0 12px',
              background: filter === f.key ? '#0d0d0f' : '#f5f5f7',
              color: filter === f.key ? '#ffffff' : '#6e6e73',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ margin: '0 12px 10px', position: 'relative' }}>
        <Search className="absolute h-4 w-4" style={{ left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#aeaeb2' }} />
        <input
          type="text"
          placeholder="Buscar"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full outline-none text-[14px]"
          style={{
            background: '#f5f5f7',
            borderRadius: '10px',
            padding: '8px 12px 8px 34px',
            color: '#0d0d0f',
            border: 'none',
          }}
        />
      </div>

      {/* List */}
      <ScrollArea className="flex-1">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-5 w-5 animate-spin" style={{ color: '#aeaeb2' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm" style={{ color: '#aeaeb2' }}>Nenhuma conversa encontrada</p>
          </div>
        ) : (
          <div className="pb-2">
            {pinned.length > 0 && (
              <>
                <div className="flex items-center gap-1.5 px-5 pt-3 pb-1">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.08em]" style={{ color: '#aeaeb2' }}>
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
                    <span className="text-[10px] font-semibold uppercase tracking-[0.08em]" style={{ color: '#aeaeb2' }}>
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
