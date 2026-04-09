import { useState } from 'react';
import { motion } from 'framer-motion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ConversationItem } from './ConversationItem';
import { ChatConversation } from '@/hooks/useChatData';
import { Search, PenLine, Loader2, MessageSquare, X } from 'lucide-react';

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

  const totalUnread = conversations.reduce((s, c) => s + c.unreadCount, 0);

  const filters: { key: Filter; label: string; count?: number }[] = [
    { key: 'all', label: 'Todas' },
    { key: 'unread', label: 'Não lidas', count: totalUnread || undefined },
    { key: 'groups', label: 'Grupos' },
  ];

  return (
    <div className="w-full flex flex-col h-full bg-black-haze-50 dark:bg-black-haze-950" style={{ borderRight: '1px solid hsl(var(--border))' }}>
      {/* Header */}
      <div className="px-4 pt-4 pb-1">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[17px] font-semibold text-foreground tracking-tight">Mensagens</h2>
            {totalUnread > 0 && (
              <span className="text-[10px] font-bold text-white bg-[#e8472a] rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                {totalUnread > 99 ? '99+' : totalUnread}
              </span>
            )}
          </div>
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={onNewConversation}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-colors text-muted-foreground hover:text-foreground hover:bg-muted"
            title="Nova conversa"
          >
            <PenLine className="h-4 w-4" />
          </motion.button>
        </div>

        {/* Filter pills */}
        <div className="flex gap-1.5 mb-2.5">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`text-[12px] font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                filter === f.key
                  ? 'bg-foreground text-card shadow-sm'
                  : 'bg-white/60 dark:bg-black-haze-800 text-muted-foreground hover:bg-white/80 dark:hover:bg-black-haze-700 hover:text-foreground'
              }`}
              style={{ height: '28px', borderRadius: '14px', padding: '0 12px' }}
            >
              {f.label}
              {f.count && f.count > 0 && (
                <span className={`text-[10px] font-bold rounded-full min-w-[14px] h-[14px] flex items-center justify-center px-0.5 ${
                  filter === f.key ? 'bg-card/20 text-card' : 'bg-[#e8472a] text-white'
                }`}>
                  {f.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-1">
          <Search className="absolute h-3.5 w-3.5 text-muted-foreground/50" style={{ left: '11px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Buscar conversa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full outline-none text-[13px] bg-white dark:bg-black-haze-900 text-foreground placeholder:text-muted-foreground/50 focus:bg-white dark:focus:bg-black-haze-900 transition-colors"
            style={{ borderRadius: '10px', padding: '7px 32px 7px 30px', border: 'none' }}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full flex items-center justify-center text-muted-foreground/50 hover:text-foreground transition-colors"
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
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground/40" />
            <span className="text-[12px] text-muted-foreground/40">Carregando...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
            <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center mb-3">
              <MessageSquare className="h-5 w-5 text-muted-foreground/30" />
            </div>
            <p className="text-[13px] font-medium text-muted-foreground/60 mb-1">
              {search ? 'Nenhum resultado' : 'Nenhuma conversa'}
            </p>
            {search && (
              <p className="text-[11px] text-muted-foreground/40">Tente buscar por outro termo</p>
            )}
          </div>
        ) : (
          <div className="pb-3 pt-1">
            {pinned.length > 0 && (
              <>
                <div className="flex items-center gap-1.5 px-5 pt-2 pb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground/40">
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
                    <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground/40">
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
