import { useState } from 'react';
import { Search, SquarePen, Loader2, Hash, HardHat, Pin } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ConversationItem } from './ConversationItem';
import { ChatConversation } from '@/hooks/useChatData';
import { useAuth } from '@/components/AuthProvider';
import { UserAvatar } from '@/components/UserAvatar';

type Filter = 'all' | 'groups' | 'direct' | 'pinned';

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
  const { profile } = useAuth();

  const filtered = conversations.filter((c) => {
    if (search && !(c.name || '').toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'groups') return c.type === 'group';
    if (filter === 'direct') return c.type === 'direct';
    if (filter === 'pinned') return c.isPinned;
    return true;
  });

  const pinned = filtered.filter((c) => c.isPinned);
  const channels = filtered.filter((c) => c.type === 'channel' && !c.isPinned);
  const groups = filtered.filter((c) => c.type === 'group' && !c.isPinned);
  const directs = filtered.filter((c) => c.type === 'direct' && !c.isPinned);

  const filters: { key: Filter; label: string; icon?: typeof Pin }[] = [
    { key: 'all', label: 'Todos' },
    { key: 'groups', label: 'Grupos' },
    { key: 'direct', label: 'Direto' },
    { key: 'pinned', label: '📌 Fixados', icon: Pin },
  ];

  return (
    <div className="w-full md:w-[288px] flex flex-col h-full" style={{ background: '#060d1f' }}>
      {/* Header */}
      <div className="px-4 pt-4 pb-0">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-white">Mensagens</h2>
          <button
            onClick={onNewConversation}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ background: 'rgba(255,255,255,0.08)' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.14)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
            title="Nova conversa"
          >
            <SquarePen className="h-4 w-4 text-white/70" />
          </button>
        </div>

        {/* User status row */}
        <div className="flex items-center gap-2 mb-3">
          <div className="relative">
            <UserAvatar
              avatarUrl={profile?.avatar_url}
              name={profile?.full_name}
              className="h-7 w-7 rounded-full"
              initialsClassName="text-[9px]"
            />
            <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2" style={{ background: '#10b981', borderColor: '#060d1f' }} />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-medium truncate" style={{ color: 'hsl(218 40% 86%)' }}>
              {profile?.full_name || 'Usuário'}
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="mx-3 mb-2">
        <div
          className="flex items-center gap-2 rounded-[10px] px-3 py-2 transition-colors"
          style={{
            background: 'rgba(255,255,255,0.07)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <Search className="h-4 w-4 flex-shrink-0" style={{ color: 'rgba(255,255,255,0.3)' }} />
          <input
            type="text"
            placeholder="Buscar conversa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none outline-none w-full text-[13px] placeholder:text-white/30 text-white/80"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-1.5 px-3 mb-2 overflow-x-auto no-scrollbar">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className="px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-all"
            style={
              filter === f.key
                ? { background: '#e8472a', color: '#ffffff', border: 'none' }
                : { background: 'transparent', color: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.15)' }
            }
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      <ScrollArea className="flex-1">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-5 w-5 animate-spin text-white/30" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>Nenhuma conversa encontrada</p>
          </div>
        ) : (
          <div className="px-1.5 pb-2">
            {pinned.length > 0 && (
              <>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] px-3 pt-3 pb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
                  📌 FIXADOS
                </p>
                {pinned.map((c) => (
                  <ConversationItem key={c.id} conversation={c} isActive={activeId === c.id} onClick={() => onSelect(c.id)} currentUserId={currentUserId} onlineUsers={onlineUsers} />
                ))}
              </>
            )}
            {channels.map((c) => (
              <ConversationItem key={c.id} conversation={c} isActive={activeId === c.id} onClick={() => onSelect(c.id)} currentUserId={currentUserId} onlineUsers={onlineUsers} />
            ))}

            {groups.length > 0 && filter !== 'direct' && (
              <>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] px-3 pt-4 pb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
                  GRUPOS DE OBRA
                </p>
                {groups.map((c) => (
                  <ConversationItem key={c.id} conversation={c} isActive={activeId === c.id} onClick={() => onSelect(c.id)} currentUserId={currentUserId} onlineUsers={onlineUsers} />
                ))}
              </>
            )}

            {directs.length > 0 && filter !== 'groups' && (
              <>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] px-3 pt-4 pb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
                  DIRETO
                </p>
                {directs.map((c) => (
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
