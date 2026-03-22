import { useState } from 'react';
import { Search, Plus, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ConversationItem } from './ConversationItem';
import { ChatConversation } from '@/hooks/useChatData';

type Filter = 'all' | 'groups' | 'direct' | 'unread';

interface ConversationListProps {
  conversations: ChatConversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNewConversation: () => void;
  currentUserId: string;
  loading?: boolean;
}

export function ConversationList({ conversations, activeId, onSelect, onNewConversation, currentUserId, loading }: ConversationListProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = conversations.filter((c) => {
    if (search && !(c.name || '').toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'groups') return c.type === 'group';
    if (filter === 'direct') return c.type === 'direct';
    if (filter === 'unread') return c.unreadCount > 0;
    return true;
  });

  const pinned = filtered.filter((c) => c.isPinned);
  const channels = filtered.filter((c) => c.type === 'channel' && !c.isPinned);
  const groups = filtered.filter((c) => c.type === 'group');
  const directs = filtered.filter((c) => c.type === 'direct');

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: 'Todos' },
    { key: 'groups', label: 'Grupos' },
    { key: 'direct', label: 'Direto' },
    { key: 'unread', label: 'Não lidos' },
  ];

  return (
    <div className="w-full md:w-[280px] border-r border-border bg-card flex flex-col h-full">
      <div className="px-4 pt-4 pb-2 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">Mensagens</h2>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onNewConversation}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar conversa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-sm"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors ${
                filter === f.key
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <ScrollArea className="flex-1">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm text-muted-foreground">Nenhuma conversa encontrada</p>
          </div>
        ) : (
          <div className="px-2 pb-2">
            {pinned.length > 0 && (
              <div className="mb-1">
                {pinned.map((c) => (
                  <ConversationItem key={c.id} conversation={c} isActive={activeId === c.id} onClick={() => onSelect(c.id)} currentUserId={currentUserId} />
                ))}
              </div>
            )}
            {channels.map((c) => (
              <ConversationItem key={c.id} conversation={c} isActive={activeId === c.id} onClick={() => onSelect(c.id)} currentUserId={currentUserId} />
            ))}

            {groups.length > 0 && filter !== 'direct' && (
              <>
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-3 pt-3 pb-1">
                  Grupos de Obra
                </p>
                {groups.map((c) => (
                  <ConversationItem key={c.id} conversation={c} isActive={activeId === c.id} onClick={() => onSelect(c.id)} currentUserId={currentUserId} />
                ))}
              </>
            )}

            {directs.length > 0 && filter !== 'groups' && (
              <>
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-3 pt-3 pb-1">
                  Direto
                </p>
                {directs.map((c) => (
                  <ConversationItem key={c.id} conversation={c} isActive={activeId === c.id} onClick={() => onSelect(c.id)} currentUserId={currentUserId} />
                ))}
              </>
            )}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
