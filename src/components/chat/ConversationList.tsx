import { useState } from 'react';
import { Search, SquarePen } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ConversationItem } from './ConversationItem';
import { ChatConversation } from '@/hooks/useChatData';
import { useAuth } from '@/components/AuthProvider';
import { Loader2 } from 'lucide-react';

type Tab = 'all' | 'unread';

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
  const [tab, setTab] = useState<Tab>('all');

  const unreadCount = conversations.filter((c) => c.unreadCount > 0).length;

  const filtered = conversations.filter((c) => {
    if (search && !(c.name || '').toLowerCase().includes(search.toLowerCase())) return false;
    if (tab === 'unread') return c.unreadCount > 0;
    return true;
  });

  const pinned = filtered.filter((c) => c.isPinned);
  const unpinned = filtered.filter((c) => !c.isPinned);

  return (
    <div className="w-full md:w-[288px] flex flex-col h-full" style={{ background: '#ffffff', borderRight: '1px solid #e5e7eb' }}>
      {/* Header */}
      <div style={{ padding: '16px 16px 0' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[18px] font-bold" style={{ color: '#111827' }}>Mensagens</h2>
          <button
            onClick={onNewConversation}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ background: '#f3f4f6' }}
            title="Nova conversa"
          >
            <SquarePen className="h-4 w-4" style={{ color: '#6b7280' }} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex" style={{ borderBottom: '1px solid #e5e7eb' }}>
          <button
            onClick={() => setTab('all')}
            className="flex-1 pb-2 text-[13px] font-semibold transition-colors"
            style={{
              color: tab === 'all' ? '#3b82f6' : '#9ca3af',
              borderBottom: tab === 'all' ? '2px solid #3b82f6' : '2px solid transparent',
            }}
          >
            Todas
          </button>
          <button
            onClick={() => setTab('unread')}
            className="flex-1 pb-2 text-[13px] font-semibold transition-colors"
            style={{
              color: tab === 'unread' ? '#3b82f6' : '#9ca3af',
              borderBottom: tab === 'unread' ? '2px solid #3b82f6' : '2px solid transparent',
            }}
          >
            Não lidas{unreadCount > 0 ? ` (${unreadCount})` : ''}
          </button>
        </div>
      </div>

      {/* Search */}
      <div style={{ padding: '12px 16px 8px' }}>
        <div
          className="flex items-center gap-2 rounded-full px-3"
          style={{
            background: '#f3f4f6',
            border: '1px solid #e5e7eb',
            height: '36px',
          }}
        >
          <Search className="h-4 w-4 flex-shrink-0" style={{ color: '#9ca3af' }} />
          <input
            type="text"
            placeholder="Busque aqui"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none outline-none w-full text-[13px]"
            style={{ color: '#374151' }}
          />
        </div>
      </div>

      {/* List */}
      <ScrollArea className="flex-1">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-5 w-5 animate-spin" style={{ color: '#d1d5db' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm" style={{ color: '#9ca3af' }}>Nenhuma conversa encontrada</p>
          </div>
        ) : (
          <div className="px-2 pb-2">
            {pinned.length > 0 && (
              <>
                <div className="flex items-center gap-1.5 px-3 pt-3 pb-1">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.08em]" style={{ color: '#9ca3af' }}>
                    Fixados
                  </span>
                  <span className="text-[10px]">📌</span>
                </div>
                {pinned.map((c) => (
                  <ConversationItem key={c.id} conversation={c} isActive={activeId === c.id} onClick={() => onSelect(c.id)} currentUserId={currentUserId} onlineUsers={onlineUsers} />
                ))}
              </>
            )}

            {unpinned.length > 0 && (
              <>
                {pinned.length > 0 && (
                  <div className="flex items-center gap-1.5 px-3 pt-4 pb-1">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.08em]" style={{ color: '#9ca3af' }}>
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
