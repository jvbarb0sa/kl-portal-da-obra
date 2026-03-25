import { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { Search, MoreVertical, Users, Loader2, Pin, HardHat, X, ChevronDown, ChevronUp } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatConversation, ChatMessage, formatMessageDate } from '@/hooks/useChatData';
import { MessageBubble, MessageReaction } from './MessageBubble';
import { DateSeparator } from './DateSeparator';
import { ChatInput } from './ChatInput';
import { ChatEmptyState } from './ChatEmptyState';
import { UserAvatar } from '@/components/UserAvatar';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface ChatAreaProps {
  conversation: ChatConversation;
  messages: ChatMessage[];
  onToggleInfo: () => void;
  onSendMessage: (content: string, replyToId?: string) => void;
  onSendFile: (file: File, caption?: string) => void;
  onSendAudio?: (blob: Blob) => void;
  currentUserId: string;
  currentUserName?: string;
  loading?: boolean;
}

export function ChatArea({ conversation, messages, onToggleInfo, onSendMessage, onSendFile, onSendAudio, currentUserId, currentUserName, loading }: ChatAreaProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchIndex, setSearchIndex] = useState(0);
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [reactions, setReactions] = useState<Record<string, MessageReaction[]>>({});
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const messageIdsRef = useRef<string[]>([]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  useEffect(() => {
    messageIdsRef.current = messages.map((m) => m.id);
  }, [messages]);

  // Search results
  const searchResults = useMemo(() => {
    if (!searchQuery || searchQuery.length < 2) return [];
    const q = searchQuery.toLowerCase();
    return messages.filter((m) => m.type === 'text' && m.content.toLowerCase().includes(q));
  }, [messages, searchQuery]);

  // Navigate search results
  useEffect(() => {
    if (searchResults.length === 0) return;
    const idx = Math.min(searchIndex, searchResults.length - 1);
    const msg = searchResults[idx];
    if (!msg) return;
    const el = document.querySelector(`[data-message-id="${msg.id}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [searchIndex, searchResults]);

  // Fetch reactions
  const fetchReactions = useCallback(async (msgIds: string[]) => {
    if (msgIds.length === 0) return;
    const { data } = await supabase.from('message_reactions').select('message_id, emoji, user_id').in('message_id', msgIds);
    if (!data) return;
    const map: Record<string, MessageReaction[]> = {};
    for (const r of data) {
      if (!map[r.message_id]) map[r.message_id] = [];
      const existing = map[r.message_id].find((x) => x.emoji === r.emoji);
      if (existing) {
        existing.count++;
        if (r.user_id === currentUserId) existing.reacted = true;
      } else {
        map[r.message_id].push({ emoji: r.emoji, count: 1, reacted: r.user_id === currentUserId });
      }
    }
    setReactions(map);
  }, [currentUserId]);

  useEffect(() => {
    if (messages.length === 0) return;
    fetchReactions(messages.map((m) => m.id));
  }, [messages, fetchReactions]);

  useEffect(() => {
    if (!conversation.id) return;
    const channel = supabase
      .channel(`reactions-${conversation.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'message_reactions' }, () => {
        fetchReactions(messageIdsRef.current);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [conversation.id, fetchReactions]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const viewport = container.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement | null;
    if (!viewport) return;
    const onScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = viewport;
      setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 120);
    };
    viewport.addEventListener('scroll', onScroll, { passive: true });
    return () => viewport.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!conversation.id) return;
    const channel = supabase.channel(`typing-${conversation.id}`);
    channel.on('broadcast', { event: 'typing' }, ({ payload }) => {
      if (payload.userId === currentUserId) return;
      setTypingUsers((prev) => {
        if (prev.includes(payload.name)) return prev;
        return [...prev, payload.name];
      });
      setTimeout(() => {
        setTypingUsers((prev) => prev.filter((n) => n !== payload.name));
      }, 3000);
    }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [conversation.id, currentUserId]);

  const handleReact = useCallback(async (messageId: string, emoji: string) => {
    const { data: existing } = await supabase.from('message_reactions').select('id').eq('message_id', messageId).eq('user_id', currentUserId).eq('emoji', emoji).maybeSingle();
    if (existing) {
      await supabase.from('message_reactions').delete().eq('id', existing.id);
    } else {
      await supabase.from('message_reactions').insert({ message_id: messageId, user_id: currentUserId, emoji });
    }
  }, [currentUserId]);

  const handlePin = useCallback(async (messageId: string) => {
    const msg = messages.find((m) => m.id === messageId);
    if (!msg) return;
    await supabase.from('messages').update({ is_pinned: !msg.isPinned }).eq('id', messageId);
  }, [messages]);

  const handleEdit = useCallback(async (messageId: string, newContent: string) => {
    const { error } = await supabase
      .from('messages')
      .update({ content: newContent, updated_at: new Date().toISOString() })
      .eq('id', messageId)
      .eq('sender_id', currentUserId);
    if (error) {
      toast({ title: 'Erro ao editar', description: error.message, variant: 'destructive' });
    }
  }, [currentUserId]);

  const handleDelete = useCallback(async (messageId: string) => {
    setDeleteTarget(messageId);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    const { error } = await supabase
      .from('messages')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', deleteTarget)
      .eq('sender_id', currentUserId);
    if (error) {
      toast({ title: 'Erro ao apagar', description: error.message, variant: 'destructive' });
    }
    setDeleteTarget(null);
  }, [deleteTarget, currentUserId]);

  const messageMap = new Map(messages.map((m) => [m.id, m]));

  const groupedMessages: { date: string; messages: ChatMessage[] }[] = [];
  let currentDate = '';
  for (const msg of messages) {
    const msgDate = new Date(msg.createdAt).toDateString();
    if (msgDate !== currentDate) {
      currentDate = msgDate;
      groupedMessages.push({ date: msg.createdAt, messages: [msg] });
    } else {
      groupedMessages[groupedMessages.length - 1].messages.push(msg);
    }
  }

  const pinnedMessages = messages.filter((m) => m.isPinned);
  const isGroup = conversation.type !== 'direct';
  const otherMember = !isGroup ? conversation.members.find((m) => m.userId !== currentUserId) : null;
  const subtitle = isGroup ? `${conversation.members.length} membros` : '';

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full">
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 shrink-0"
        style={{ height: '56px', background: '#ffffff', borderBottom: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', zIndex: 10 }}
      >
        <div className="flex items-center gap-3 min-w-0">
          {isGroup ? (
            <div className="h-[38px] w-[38px] rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'hsl(220 45% 96%)' }}>
              <HardHat className="h-[18px] w-[18px]" style={{ color: '#1a2b5e' }} />
            </div>
          ) : (
            <UserAvatar avatarUrl={otherMember?.avatarUrl} name={otherMember?.profileName} className="h-[38px] w-[38px] rounded-full" initialsClassName="text-[11px]" />
          )}
          <div className="min-w-0">
            <h3 className="text-[15px] font-bold truncate" style={{ color: '#0a0f1e' }}>{conversation.name}</h3>
            {subtitle && <p className="text-[12px]" style={{ color: '#718096' }}>{subtitle}</p>}
          </div>
        </div>
        <div className="flex items-center gap-1">
          {pinnedMessages.length > 0 && (
            <button
              onClick={() => setPinnedOpen(!pinnedOpen)}
              className="h-[34px] px-2.5 rounded-lg flex items-center gap-1.5 transition-colors"
              style={{ color: pinnedOpen ? '#f59e0b' : '#4a5568', background: pinnedOpen ? '#fffbeb' : 'transparent' }}
              onMouseEnter={(e) => { if (!pinnedOpen) e.currentTarget.style.background = '#f0f2f5'; }}
              onMouseLeave={(e) => { if (!pinnedOpen) e.currentTarget.style.background = 'transparent'; }}
            >
              <Pin className="h-[16px] w-[16px]" />
              <span className="text-[12px] font-bold">{pinnedMessages.length}</span>
            </button>
          )}
          <button
            onClick={() => { setSearchOpen(!searchOpen); if (searchOpen) { setSearchQuery(''); setSearchIndex(0); } }}
            className="h-[34px] w-[34px] rounded-lg flex items-center justify-center transition-colors"
            style={{ color: '#4a5568' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#f0f2f5'; e.currentTarget.style.color = '#1a2b5e'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#4a5568'; }}
          >
            <Search className="h-[18px] w-[18px]" />
          </button>
          <button
            onClick={onToggleInfo}
            className="h-[34px] w-[34px] rounded-lg flex items-center justify-center transition-colors"
            style={{ color: '#4a5568' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#f0f2f5'; e.currentTarget.style.color = '#1a2b5e'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#4a5568'; }}
          >
            <Users className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      {/* Search bar */}
      {searchOpen && (
        <div className="flex items-center gap-2 px-4 py-2 transition-all" style={{ background: '#ffffff', borderBottom: '1px solid #e2e8f0' }}>
          <Search className="h-4 w-4 flex-shrink-0" style={{ color: '#718096' }} />
          <input
            type="text"
            placeholder="Buscar nesta conversa..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setSearchIndex(0); }}
            className="flex-1 bg-transparent border-none outline-none text-[13px]"
            style={{ color: '#1e2a3a' }}
            autoFocus
          />
          {searchResults.length > 0 && (
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-medium tabular-nums" style={{ color: '#718096' }}>
                {searchIndex + 1}/{searchResults.length}
              </span>
              <button onClick={() => setSearchIndex((i) => Math.max(0, i - 1))} className="h-5 w-5 rounded flex items-center justify-center hover:bg-[#f0f2f5]">
                <ChevronUp className="h-3.5 w-3.5" style={{ color: '#4a5568' }} />
              </button>
              <button onClick={() => setSearchIndex((i) => Math.min(searchResults.length - 1, i + 1))} className="h-5 w-5 rounded flex items-center justify-center hover:bg-[#f0f2f5]">
                <ChevronDown className="h-3.5 w-3.5" style={{ color: '#4a5568' }} />
              </button>
            </div>
          )}
          {searchQuery && searchResults.length === 0 && (
            <span className="text-[11px]" style={{ color: '#9ca3af' }}>Sem resultados</span>
          )}
          <button onClick={() => { setSearchOpen(false); setSearchQuery(''); setSearchIndex(0); }}>
            <X className="h-4 w-4" style={{ color: '#718096' }} />
          </button>
        </div>
      )}

      {/* Pinned messages panel */}
      {pinnedOpen && pinnedMessages.length > 0 && (
        <div className="px-4 py-2 space-y-1" style={{ background: '#fffbeb', borderBottom: '1px solid #fde68a' }}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#b45309' }}>📌 Mensagens fixadas ({pinnedMessages.length})</span>
            <button onClick={() => setPinnedOpen(false)}><X className="h-3.5 w-3.5" style={{ color: '#b45309' }} /></button>
          </div>
          {pinnedMessages.slice(0, 3).map((pm) => (
            <div key={pm.id} className="flex items-center gap-2 p-2 rounded-lg bg-white/60">
              <p className="text-[11px] font-bold" style={{ color: '#1a2b5e' }}>{pm.senderName}:</p>
              <p className="text-[12px] truncate flex-1" style={{ color: '#4a5568' }}>
                {pm.type !== 'text' ? (pm.type === 'image' ? '📷 Imagem' : '📎 Arquivo') : pm.content}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="relative flex-1 min-h-0">
        <ScrollArea ref={scrollContainerRef} className="h-full" style={{ background: '#fafbfc' }}>
          <div className="px-5 py-4 min-h-full">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-5 w-5 animate-spin" style={{ color: '#718096' }} />
              </div>
            ) : messages.length === 0 ? (
              <ChatEmptyState type="no-messages" conversationName={otherMember?.profileName || conversation.name || undefined} />
            ) : (
              groupedMessages.map((group) => (
                <div key={group.date}>
                  <DateSeparator label={formatMessageDate(group.date)} />
                  {group.messages.map((msg, idx) => {
                    const prev = idx > 0 ? group.messages[idx - 1] : null;
                    const isConsecutive = prev?.senderId === msg.senderId && prev?.type !== 'system' && msg.type !== 'system';
                    const replyMsg = msg.replyToId ? messageMap.get(msg.replyToId) || null : null;
                    return (
                      <MessageBubble
                        key={msg.id}
                        message={msg}
                        showSender={isGroup}
                        isConsecutive={isConsecutive}
                        currentUserId={currentUserId}
                        replyMessage={replyMsg}
                        reactions={reactions[msg.id]}
                        highlightQuery={searchQuery.length >= 2 ? searchQuery : undefined}
                        onReply={setReplyingTo}
                        onPin={handlePin}
                        onReact={handleReact}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                      />
                    );
                  })}
                </div>
              ))
            )}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>

        <button
          onClick={scrollToBottom}
          className={`absolute bottom-4 right-4 h-9 w-9 rounded-full flex items-center justify-center transition-all duration-200 ${showScrollBtn ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'}`}
          style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 2px 12px rgba(0,0,0,0.12)', color: '#4a5568' }}
        >
          <ChevronDown className="h-5 w-5" />
        </button>
      </div>

      {/* Typing indicator */}
      {typingUsers.length > 0 && (
        <div className="px-5 py-1.5 flex items-center gap-2" style={{ background: '#ffffff' }}>
          <div className="flex gap-0.5">
            <span className="h-1.5 w-1.5 rounded-full animate-bounce" style={{ background: '#718096', animationDelay: '0ms' }} />
            <span className="h-1.5 w-1.5 rounded-full animate-bounce" style={{ background: '#718096', animationDelay: '150ms' }} />
            <span className="h-1.5 w-1.5 rounded-full animate-bounce" style={{ background: '#718096', animationDelay: '300ms' }} />
          </div>
          <span className="text-[12px] italic" style={{ color: '#718096' }}>
            {typingUsers.length === 1 ? `${typingUsers[0]} está digitando...` : `${typingUsers.join(', ')} estão digitando...`}
          </span>
        </div>
      )}

      <ChatInput
        onSend={onSendMessage}
        onSendFile={onSendFile}
        onSendAudio={onSendAudio}
        replyingTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
        conversationId={conversation.id}
        currentUserId={currentUserId}
        currentUserName={currentUserName}
      />

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apagar mensagem?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita. A mensagem será removida da conversa.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Apagar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
