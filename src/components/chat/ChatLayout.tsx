import { useState, useCallback, useRef, useEffect } from 'react';
import { ConversationList } from './ConversationList';
import { ChatArea } from './ChatArea';
import { ChatInfoPanel } from './ChatInfoPanel';
import { ChatEmptyState } from './ChatEmptyState';
import {
  mockConversations, mockMessages, getConversationMessages, getUserById,
  CURRENT_USER_ID, MockMessage, MockConversation, getSortedConversations,
  getConversationDisplayName, getLastMessage, formatMessageTime,
} from './chatMockData';
import { useIsMobile } from '@/hooks/use-mobile';
import { ArrowLeft, Users, HardHat, Hash } from 'lucide-react';
import { UserAvatar } from '@/components/UserAvatar';

const DEFAULT_CONVERSATION = 'c-geral';

export function ChatLayout() {
  const isMobile = useIsMobile();
  const [activeId, setActiveId] = useState<string>(DEFAULT_CONVERSATION);
  const [infoPanelOpen, setInfoPanelOpen] = useState(false);
  const [mobileView, setMobileView] = useState<'list' | 'chat' | 'info'>('list');
  const [localMessages, setLocalMessages] = useState<MockMessage[]>(mockMessages);

  const activeConversation = mockConversations.find((c) => c.id === activeId) || null;
  const messages = localMessages.filter((m) => m.conversationId === activeId);

  const handleSelect = useCallback((id: string) => {
    setActiveId(id);
    if (isMobile) setMobileView('chat');
  }, [isMobile]);

  const handleSendMessage = useCallback((content: string) => {
    if (!activeId) return;
    const newMsg: MockMessage = {
      id: `msg-${Date.now()}`,
      conversationId: activeId,
      senderId: CURRENT_USER_ID,
      type: 'text',
      content,
      createdAt: new Date().toISOString(),
      readBy: [CURRENT_USER_ID],
    };
    setLocalMessages((prev) => [...prev, newMsg]);
  }, [activeId]);

  const handleSendFile = useCallback((file: File, caption?: string) => {
    if (!activeId) return;
    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf';
    const newMsg: MockMessage = {
      id: `msg-${Date.now()}`,
      conversationId: activeId,
      senderId: CURRENT_USER_ID,
      type: isImage ? 'image' : isPdf ? 'pdf' : 'file',
      content: caption || '',
      fileUrl: isImage ? URL.createObjectURL(file) : '#',
      fileName: file.name,
      fileSize: `${(file.size / 1024).toFixed(0)} KB`,
      createdAt: new Date().toISOString(),
      readBy: [CURRENT_USER_ID],
    };
    setLocalMessages((prev) => [...prev, newMsg]);
  }, [activeId]);

  const sortedConvs = getSortedConversations();

  // ─── MOBILE ───
  if (isMobile) {
    if (mobileView === 'chat' && activeConversation) {
      const isGroup = activeConversation.type !== 'direct';
      const otherUser = !isGroup
        ? getUserById(activeConversation.memberIds.find((id) => id !== CURRENT_USER_ID) || '')
        : null;
      return (
        <div className="flex flex-col h-[calc(100dvh-8rem)]">
          <div className="flex items-center gap-3 px-3 py-2 shrink-0" style={{ background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #e8e8ec' }}>
            <button onClick={() => setMobileView('list')} className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ color: '#0d0d0f' }}>
              <ArrowLeft className="h-5 w-5" />
            </button>
            {activeConversation.type === 'channel' ? (
              <div className="h-8 w-8 rounded-full flex items-center justify-center" style={{ background: '#e8472a' }}>
                <Hash className="h-4 w-4 text-white" />
              </div>
            ) : isGroup ? (
              <div className="h-8 w-8 rounded-full flex items-center justify-center" style={{ background: '#1c1c1e' }}>
                <HardHat className="h-4 w-4 text-white" />
              </div>
            ) : (
              <div className="h-8 w-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold" style={{ background: otherUser?.avatarBg || '#374151' }}>
                {otherUser?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h3 className="text-[14px] font-bold truncate" style={{ color: '#0d0d0f' }}>
                {getConversationDisplayName(activeConversation, CURRENT_USER_ID)}
              </h3>
            </div>
            <button onClick={() => setMobileView('info')} className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ color: '#6e6e73' }}>
              <Users className="h-4 w-4" />
            </button>
          </div>
          <ChatAreaMock
            conversation={activeConversation}
            messages={messages}
            onToggleInfo={() => setMobileView('info')}
            onSendMessage={handleSendMessage}
            onSendFile={handleSendFile}
          />
        </div>
      );
    }

    if (mobileView === 'info' && activeConversation) {
      return (
        <div className="flex flex-col h-[calc(100dvh-8rem)]">
          <div className="flex items-center gap-2 px-3 py-2 shrink-0" style={{ background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #e8e8ec' }}>
            <button onClick={() => setMobileView('chat')} className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ color: '#0d0d0f' }}>
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h3 className="text-[14px] font-bold" style={{ color: '#0d0d0f' }}>Detalhes</h3>
          </div>
          <ChatInfoPanelMock conversation={activeConversation} onClose={() => setMobileView('chat')} />
        </div>
      );
    }

    return (
      <div className="h-[calc(100dvh-8rem)]">
        <ConversationListMock conversations={sortedConvs} activeId={activeId} onSelect={handleSelect} localMessages={localMessages} />
      </div>
    );
  }

  // ─── DESKTOP ───
  return (
    <div className="flex h-full w-full overflow-hidden">
      <div className="w-[300px] flex-shrink-0 h-full">
        <ConversationListMock conversations={sortedConvs} activeId={activeId} onSelect={handleSelect} localMessages={localMessages} />
      </div>

      {activeConversation ? (
        <ChatAreaMock conversation={activeConversation} messages={messages} onToggleInfo={() => setInfoPanelOpen(!infoPanelOpen)} onSendMessage={handleSendMessage} onSendFile={handleSendFile} />
      ) : (
        <div className="flex-1 min-w-0"><ChatEmptyState type="no-selection" /></div>
      )}

      {infoPanelOpen && activeConversation && (
        <div className="w-[280px] flex-shrink-0 h-full">
          <ChatInfoPanelMock conversation={activeConversation} onClose={() => setInfoPanelOpen(false)} />
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   INLINE MOCK SUB-COMPONENTS
   ════════════════════════════════════════════════════════════ */

import { Search, SquarePen, Loader2, Pin } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

// ── Conversation List (Mock) ──
function ConversationListMock({ conversations, activeId, onSelect, localMessages }: {
  conversations: MockConversation[]; activeId: string; onSelect: (id: string) => void; localMessages: MockMessage[];
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'groups'>('all');

  function getLastMsg(convId: string) {
    const msgs = localMessages.filter((m) => m.conversationId === convId);
    return msgs[msgs.length - 1];
  }

  function hasUnread(conv: MockConversation) {
    const last = getLastMsg(conv.id);
    return last && !last.readBy.includes(CURRENT_USER_ID) && last.senderId !== CURRENT_USER_ID;
  }

  const filtered = conversations.filter((c) => {
    const name = getConversationDisplayName(c, CURRENT_USER_ID);
    if (search && !name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'unread') return hasUnread(c);
    if (filter === 'groups') return c.type === 'group' || c.type === 'channel';
    return true;
  });

  const pinned = filtered.filter((c) => c.isPinned);
  const unpinned = filtered.filter((c) => !c.isPinned);

  const filters: { key: typeof filter; label: string }[] = [
    { key: 'all', label: 'Todas' },
    { key: 'unread', label: 'Não lidas' },
    { key: 'groups', label: 'Grupos' },
  ];

  return (
    <div className="w-full h-full flex flex-col overflow-hidden" style={{ background: '#ffffff', borderRight: '1px solid #e8e8ec' }}>
      {/* Header */}
      <div style={{ padding: '16px 16px 12px' }}>
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-bold" style={{ color: '#0d0d0f' }}>Mensagens</h2>
          <button className="h-7 w-7 rounded-lg flex items-center justify-center transition-colors" style={{ color: '#aeaeb2' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#0d0d0f'; e.currentTarget.style.background = '#f5f5f7'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = '#aeaeb2'; e.currentTarget.style.background = 'transparent'; }}
            title="Nova conversa">
            <SquarePen className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex gap-1.5" style={{ padding: '0 12px 10px' }}>
        {filters.map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className="text-[13px] font-medium transition-colors"
            style={{
              height: '28px', borderRadius: '14px', padding: '0 12px',
              background: filter === f.key ? '#0d0d0f' : '#f5f5f7',
              color: filter === f.key ? '#ffffff' : '#6e6e73',
            }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ margin: '0 12px 10px', position: 'relative' }}>
        <Search className="absolute h-4 w-4" style={{ left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#aeaeb2' }} />
        <input type="text" placeholder="Buscar" value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full outline-none text-[14px]"
          style={{ background: '#f5f5f7', borderRadius: '10px', padding: '8px 12px 8px 34px', color: '#0d0d0f', border: 'none' }} />
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
        <style>{`.chat-list-scroll::-webkit-scrollbar { width: 0; display: none; }`}</style>
        <div className="chat-list-scroll pb-2">
          {pinned.length > 0 && (
            <>
              <div className="flex items-center gap-1.5 px-5 pt-3 pb-1">
                <span className="text-[10px] font-semibold uppercase tracking-[0.08em]" style={{ color: '#aeaeb2' }}>Fixados</span>
              </div>
              {pinned.map((c) => (
                <ConvItem key={c.id} conv={c} isActive={activeId === c.id} onClick={() => onSelect(c.id)} lastMsg={getLastMsg(c.id)} />
              ))}
            </>
          )}
          {unpinned.length > 0 && (
            <>
              {pinned.length > 0 && (
                <div className="flex items-center gap-1.5 px-5 pt-4 pb-1">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.08em]" style={{ color: '#aeaeb2' }}>Conversas</span>
                </div>
              )}
              {unpinned.map((c) => (
                <ConvItem key={c.id} conv={c} isActive={activeId === c.id} onClick={() => onSelect(c.id)} lastMsg={getLastMsg(c.id)} />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Single Conversation Item (Mock) ──
function ConvItem({ conv, isActive, onClick, lastMsg }: {
  conv: MockConversation; isActive: boolean; onClick: () => void; lastMsg?: MockMessage;
}) {
  const displayName = getConversationDisplayName(conv, CURRENT_USER_ID);
  const time = lastMsg ? formatMessageTime(lastMsg.createdAt) : '';
  const unread = conv.memberIds.includes(CURRENT_USER_ID)
    ? (lastMsg && !lastMsg.readBy.includes(CURRENT_USER_ID) && lastMsg.senderId !== CURRENT_USER_ID ? 1 : 0)
    : 0;

  let preview = '';
  if (lastMsg && lastMsg.type !== 'system') {
    const sender = getUserById(lastMsg.senderId);
    const isMineMsg = lastMsg.senderId === CURRENT_USER_ID;
    const prefix = conv.type !== 'direct'
      ? `${isMineMsg ? 'Você' : (sender?.name || 'Alguém')}: `
      : isMineMsg ? 'Você: ' : '';
    if (lastMsg.type === 'image') preview = `${prefix}📷 Imagem`;
    else if (lastMsg.type === 'pdf') preview = `${prefix}📄 PDF`;
    else if (lastMsg.type === 'file') preview = `${prefix}📎 Arquivo`;
    else preview = `${prefix}${lastMsg.content}`;
  } else if (lastMsg?.type === 'system') {
    preview = lastMsg.content;
  }

  const otherUser = conv.type === 'direct'
    ? getUserById(conv.memberIds.find((id) => id !== CURRENT_USER_ID) || '')
    : null;

  return (
    <button onClick={onClick}
      className="w-full flex items-center text-left transition-colors duration-75"
      style={{ padding: '10px 14px', borderRadius: '12px', gap: '10px', margin: '2px 6px', background: isActive ? '#f0f0f2' : 'transparent' }}
      onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = '#f5f5f7'; }}
      onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
    >
      {/* Avatar */}
      {conv.type === 'channel' ? (
        <div className="flex items-center justify-center flex-shrink-0" style={{ height: '42px', width: '42px', borderRadius: '50%', background: '#e8472a' }}>
          <Hash className="h-[18px] w-[18px] text-white" />
        </div>
      ) : conv.type === 'group' ? (
        <div className="flex items-center justify-center flex-shrink-0" style={{ height: '42px', width: '42px', borderRadius: '50%', background: '#1c1c1e' }}>
          <HardHat className="h-[18px] w-[18px] text-white/80" />
        </div>
      ) : (
        <div className="relative flex-shrink-0">
          <div className="rounded-full flex items-center justify-center text-white text-[11px] font-bold" style={{ height: '42px', width: '42px', background: otherUser?.avatarBg || '#374151' }}>
            {otherUser?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          {otherUser?.status === 'online' && (
            <div className="absolute rounded-full" style={{ bottom: 0, right: 0, height: '10px', width: '10px', background: '#34c759', border: '2.5px solid #ffffff' }} />
          )}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <span className="text-[14px] truncate" style={{ color: '#0d0d0f', fontWeight: unread > 0 ? 600 : 400 }}>{displayName}</span>
          <span className="text-[12px] flex-shrink-0 ml-2 tabular-nums" style={{ color: '#aeaeb2' }}>{time}</span>
        </div>
        {preview && (
          <div className="flex items-center gap-1.5 mt-0.5">
            <p className="text-[13px] truncate flex-1" style={{ color: '#6e6e73' }}>{preview}</p>
            {unread > 0 && (
              <div className="flex-shrink-0 flex items-center justify-center" style={{ minWidth: '20px', height: '20px', borderRadius: '10px', background: '#0d0d0f', padding: '0 5px' }}>
                <span className="text-[11px] font-bold text-white">{unread}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </button>
  );
}

// ── Chat Area (Mock) ──
import { Search as SearchIcon, MoreVertical, X, Loader2 as Loader, ChevronRight } from 'lucide-react';
import { ChatInput } from './ChatInput';
import { DateSeparator } from './DateSeparator';
import { formatMessageDate } from './chatMockData';
import { motion } from 'framer-motion';
import { Check, CheckCheck, FileText, Download, Smile, Reply, MoreHorizontal, Image as ImageIcon } from 'lucide-react';

function ChatAreaMock({ conversation, messages, onToggleInfo, onSendMessage, onSendFile }: {
  conversation: MockConversation; messages: MockMessage[]; onToggleInfo: () => void;
  onSendMessage: (content: string) => void; onSendFile: (file: File, caption?: string) => void;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages.length]);

  const isGroup = conversation.type !== 'direct';
  const displayName = getConversationDisplayName(conversation, CURRENT_USER_ID);
  const subtitle = isGroup ? `${conversation.memberIds.length} membros` : '';

  const otherUser = !isGroup ? getUserById(conversation.memberIds.find((id) => id !== CURRENT_USER_ID) || '') : null;

  const groupedMessages: { date: string; messages: MockMessage[] }[] = [];
  let currentDate = '';
  for (const msg of messages) {
    const msgDate = new Date(msg.createdAt).toDateString();
    if (msgDate !== currentDate) { currentDate = msgDate; groupedMessages.push({ date: msg.createdAt, messages: [msg] }); }
    else { groupedMessages[groupedMessages.length - 1].messages.push(msg); }
  }

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-[18px] shrink-0"
        style={{ height: '56px', background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderBottom: '1px solid #e8e8ec', zIndex: 10 }}>
        <div className="flex items-center gap-3 min-w-0">
          {conversation.type === 'channel' ? (
            <div className="h-9 w-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#e8472a' }}>
              <Hash className="h-[18px] w-[18px] text-white" />
            </div>
          ) : isGroup ? (
            <div className="h-9 w-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#1c1c1e' }}>
              <HardHat className="h-[18px] w-[18px] text-white" />
            </div>
          ) : (
            <div className="h-9 w-9 rounded-full flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0" style={{ background: otherUser?.avatarBg || '#374151' }}>
              {otherUser?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-[15px] font-bold truncate" style={{ color: '#0d0d0f' }}>{displayName}</h3>
            {subtitle ? (
              <p className="text-[12px]" style={{ color: '#aeaeb2' }}>{subtitle}</p>
            ) : otherUser ? (
              <p className="text-[12px]" style={{ color: otherUser.status === 'online' ? '#34c759' : '#aeaeb2' }}>
                {otherUser.status === 'online' ? 'Online agora' : otherUser.status === 'away' ? 'Ausente' : 'Offline'}
              </p>
            ) : null}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setSearchOpen(!searchOpen)}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-colors" style={{ color: '#6e6e73' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#f5f5f7'; e.currentTarget.style.color = '#0d0d0f'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#6e6e73'; }}>
            <SearchIcon className="h-[18px] w-[18px]" />
          </button>
          <button onClick={onToggleInfo}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-colors" style={{ color: '#6e6e73' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#f5f5f7'; e.currentTarget.style.color = '#0d0d0f'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#6e6e73'; }}>
            <Users className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      {/* Search bar */}
      {searchOpen && (
        <div className="flex items-center gap-2 px-4 py-2" style={{ background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(8px)', borderBottom: '1px solid #e8e8ec' }}>
          <SearchIcon className="h-4 w-4 flex-shrink-0" style={{ color: '#aeaeb2' }} />
          <input type="text" placeholder="Buscar nesta conversa..." value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-[14px]" style={{ color: '#0d0d0f' }} autoFocus />
          <button onClick={() => { setSearchOpen(false); setSearchQuery(''); }}>
            <X className="h-4 w-4" style={{ color: '#aeaeb2' }} />
          </button>
        </div>
      )}

      {/* Pinned message banner */}
      {conversation.pinnedMessage && (
        <div className="mx-4 mt-3 px-3.5 py-2 flex items-center gap-2" style={{ background: 'rgba(255,159,10,0.08)', borderLeft: '3px solid #ff9f0a', borderRadius: '0 10px 10px 0' }}>
          <Pin className="h-3.5 w-3.5 flex-shrink-0" style={{ color: '#ff9f0a' }} />
          <span className="text-[11px] font-semibold" style={{ color: '#ff9f0a' }}>Mensagem fixada</span>
          <span className="text-[13px] font-medium truncate flex-1" style={{ color: '#6e6e73' }}>{conversation.pinnedMessage}</span>
          <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" style={{ color: '#aeaeb2' }} />
        </div>
      )}

      {/* Messages */}
      <ScrollArea className="flex-1" style={{ background: '#f0f0f2' }}>
        <div className="px-[18px] py-4 min-h-full">
          {messages.length === 0 ? (
            <ChatEmptyState type="no-messages" />
          ) : (
            groupedMessages.map((group) => (
              <div key={group.date}>
                <DateSeparator label={formatMessageDate(group.date)} />
                {group.messages.map((msg, idx) => {
                  const prev = idx > 0 ? group.messages[idx - 1] : null;
                  const isConsecutive = prev?.senderId === msg.senderId && prev?.type !== 'system' && msg.type !== 'system';
                  return (
                    <MockMessageBubble key={msg.id} message={msg} showSender={isGroup} isConsecutive={isConsecutive} />
                  );
                })}
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <ChatInput onSend={onSendMessage} onSendFile={onSendFile} />
    </div>
  );
}

// ── Message Bubble (Mock) ──
const sentVariants = { hidden: { opacity: 0, scale: 0.92 }, visible: { opacity: 1, scale: 1, transition: { duration: 0.15, ease: [0.34, 1.56, 0.64, 1] } } };
const recvVariants = { hidden: { opacity: 0, x: -8 }, visible: { opacity: 1, x: 0, transition: { duration: 0.14, ease: 'easeOut' } } };
const toolbarAnim = { hidden: { opacity: 0, y: 4 }, visible: { opacity: 1, y: 0, transition: { duration: 0.12, ease: 'easeOut' } } };

function isEmojiOnly(text: string): boolean {
  const emojiRegex = /^[\p{Emoji_Presentation}\p{Extended_Pictographic}\s]+$/u;
  return emojiRegex.test(text) && text.trim().length <= 6;
}

function MockMessageBubble({ message, showSender, isConsecutive }: {
  message: MockMessage; showSender: boolean; isConsecutive: boolean;
}) {
  const [lightbox, setLightbox] = useState(false);
  const [hovered, setHovered] = useState(false);
  const isMine = message.senderId === CURRENT_USER_ID;
  const time = formatMessageTime(message.createdAt);
  const sender = getUserById(message.senderId);
  const isRead = message.readBy.length > 1;
  const emojiOnly = message.type === 'text' && isEmojiOnly(message.content);

  if (message.type === 'system') {
    return (
      <div className="flex justify-center my-3">
        <span className="text-[12px] font-medium px-4 py-1.5 rounded-full" style={{ color: '#6e6e73', background: 'rgba(0,0,0,0.07)' }}>
          {message.content}
        </span>
      </div>
    );
  }

  function getFileIcon(fileName: string | null) {
    if (!fileName) return { color: '#3b82f6' };
    const ext = fileName.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf': return { color: '#dc2626' };
      case 'xlsx': case 'xls': return { color: '#16a34a' };
      default: return { color: '#8b5cf6' };
    }
  }

  const fileColor = getFileIcon(message.fileName).color;
  const getBorderRadius = () => {
    if (isMine) return isConsecutive ? '18px 4px 4px 18px' : '18px 18px 4px 18px';
    return isConsecutive ? '4px 18px 18px 4px' : '18px 18px 18px 4px';
  };

  return (
    <>
      <motion.div
        variants={isMine ? sentVariants : recvVariants}
        initial="hidden"
        animate="visible"
        className={`flex ${isMine ? 'justify-end' : 'justify-start'} ${isConsecutive ? 'mt-[3px]' : 'mt-4'} group relative`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className={`flex gap-1.5 max-w-[65%] ${isMine ? 'flex-row-reverse' : ''}`}>
          {/* Avatar */}
          {showSender && !isMine && !isConsecutive ? (
            <div className="h-7 w-7 rounded-full flex items-center justify-center text-white text-[9px] font-bold mt-0.5 flex-shrink-0"
              style={{ background: sender?.avatarBg || '#374151' }}>
              {sender?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
          ) : showSender && !isMine ? (
            <div className="w-7 flex-shrink-0" />
          ) : null}

          <div className="min-w-[80px] relative">
            {showSender && !isMine && !isConsecutive && (
              <p className="text-[12px] font-semibold mb-1 ml-1" style={{ color: '#6e6e73' }}>{sender?.name}</p>
            )}

            {emojiOnly ? (
              <div>
                <span className="text-[36px] leading-none">{message.content}</span>
                <div className="flex items-center justify-end gap-1 mt-1">
                  <span className="text-[11px]" style={{ color: '#aeaeb2' }}>{time}</span>
                  {isMine && (isRead ? <CheckCheck className="h-3.5 w-3.5" style={{ color: '#007aff' }} /> : <Check className="h-3.5 w-3.5" style={{ color: '#aeaeb2' }} />)}
                </div>
              </div>
            ) : (
              <div className="relative px-3.5 py-2.5"
                style={isMine
                  ? { background: '#122044', borderRadius: getBorderRadius(), boxShadow: '0 2px 8px rgba(18,32,68,0.25)', color: '#ffffff' }
                  : { background: '#e8472a', borderRadius: getBorderRadius(), boxShadow: '0 2px 8px rgba(232,71,42,0.2)', color: '#ffffff' }
                }>

                {/* Image */}
                {message.type === 'image' && (
                  <div className="mb-1.5 -mx-1 -mt-0.5">
                    {message.fileUrl ? (
                      <div className="relative rounded-[10px] overflow-hidden cursor-pointer" onClick={() => setLightbox(true)}>
                        <div className="w-[280px] h-[200px] flex items-center justify-center rounded-[10px]" style={{ background: isMine ? 'rgba(255,255,255,0.08)' : '#f5f5f7' }}>
                          <ImageIcon className="h-10 w-10" style={{ color: isMine ? 'rgba(255,255,255,0.3)' : '#aeaeb2' }} />
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}

                {/* File */}
                {(message.type === 'pdf' || message.type === 'file') && (
                  <div className="flex items-center gap-3 p-3 rounded-[10px] mb-1.5" style={{ background: isMine ? 'rgba(255,255,255,0.12)' : '#f5f5f7' }}>
                    <div className="h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: isMine ? 'rgba(255,255,255,0.12)' : `${fileColor}12` }}>
                      <FileText className="h-[18px] w-[18px]" style={{ color: isMine ? '#ffffff' : fileColor }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-semibold truncate" style={{ color: isMine ? '#ffffff' : '#0d0d0f' }}>{message.fileName}</p>
                      <p className="text-[12px]" style={{ color: isMine ? 'rgba(255,255,255,0.5)' : '#aeaeb2' }}>{message.fileSize}</p>
                    </div>
                    <button className="h-7 w-7 rounded-full flex items-center justify-center" style={{ background: isMine ? 'rgba(255,255,255,0.12)' : 'transparent', color: isMine ? '#ffffff' : '#6e6e73' }}>
                      <Download className="h-[14px] w-[14px]" />
                    </button>
                  </div>
                )}

                {/* Text */}
                {message.content && (
                  <p className="text-[15px] whitespace-pre-wrap break-words" style={{ lineHeight: '1.5' }}>{message.content}</p>
                )}

                {/* Footer */}
                <div className="flex items-center justify-end gap-[3px] mt-1">
                  <span className="text-[11px]" style={{ color: isMine ? 'rgba(255,255,255,0.45)' : '#aeaeb2' }}>{time}</span>
                  {isMine && (isRead ? <CheckCheck className="h-3.5 w-3.5" style={{ color: '#64b5f6' }} /> : <Check className="h-3.5 w-3.5" style={{ color: 'rgba(255,255,255,0.45)' }} />)}
                </div>
              </div>
            )}

            {/* Hover toolbar */}
            {hovered && (
              <motion.div variants={toolbarAnim} initial="hidden" animate="visible"
                className={`absolute -top-3.5 ${isMine ? 'left-0' : 'right-0'} flex items-center gap-0.5 px-1.5 py-1 rounded-full z-10`}
                style={{ background: '#ffffff', border: '1px solid #e8e8ec', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
                <button className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-[#f5f5f7]"><Smile className="h-3.5 w-3.5" style={{ color: '#6e6e73' }} /></button>
                <button className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-[#f5f5f7]"><Reply className="h-3.5 w-3.5" style={{ color: '#6e6e73' }} /></button>
                <button className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-[#f5f5f7]"><Pin className="h-3.5 w-3.5" style={{ color: '#6e6e73' }} /></button>
                <button className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-[#f5f5f7]"><MoreHorizontal className="h-3.5 w-3.5" style={{ color: '#6e6e73' }} /></button>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Lightbox */}
      {lightbox && message.fileUrl && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center cursor-pointer" style={{ background: 'rgba(0,0,0,0.92)' }} onClick={() => setLightbox(false)}>
          <div className="w-[280px] h-[200px] flex items-center justify-center rounded-[10px]" style={{ background: '#374151' }}>
            <ImageIcon className="h-16 w-16" style={{ color: '#aeaeb2' }} />
          </div>
        </div>
      )}
    </>
  );
}

// ── Info Panel (Mock) ──
import { UserPlus, LogOut as LogOutIcon, CheckSquare } from 'lucide-react';

function ChatInfoPanelMock({ conversation, onClose }: { conversation: MockConversation; onClose: () => void; }) {
  const [activeTab, setActiveTab] = useState<'details' | 'files' | 'tasks'>('details');
  const isGroup = conversation.type !== 'direct';
  const tabs = [
    { key: 'details' as const, label: 'Detalhes' },
    { key: 'files' as const, label: 'Arquivos' },
    { key: 'tasks' as const, label: 'Tarefas' },
  ];
  const members = conversation.memberIds.map((id) => getUserById(id)).filter(Boolean);
  const otherUser = !isGroup ? getUserById(conversation.memberIds.find((id) => id !== CURRENT_USER_ID) || '') : null;

  return (
    <div className="w-full h-full flex flex-col" style={{ background: '#ffffff', borderLeft: '1px solid #e8e8ec' }}>
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid #e8e8ec' }}>
        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className="px-2.5 py-1.5 text-[12px] font-semibold transition-colors"
              style={{ color: activeTab === tab.key ? '#0d0d0f' : '#aeaeb2', borderBottom: activeTab === tab.key ? '2px solid #0d0d0f' : '2px solid transparent' }}>
              {tab.label}
            </button>
          ))}
        </div>
        <button onClick={onClose} className="h-7 w-7 rounded-lg flex items-center justify-center transition-colors hover:bg-[#f5f5f7]" style={{ color: '#aeaeb2' }}>
          <X className="h-4 w-4" />
        </button>
      </div>

      <ScrollArea className="flex-1">
        {activeTab === 'details' && (
          <div className="p-4 space-y-4">
            {isGroup ? (
              <>
                <div className="text-center">
                  <div className="h-[60px] w-[60px] rounded-full flex items-center justify-center mx-auto mb-2"
                    style={{ background: conversation.type === 'channel' ? '#e8472a' : '#1c1c1e' }}>
                    {conversation.type === 'channel' ? <Hash className="h-7 w-7 text-white" /> : <HardHat className="h-7 w-7 text-white" />}
                  </div>
                  <h4 className="font-bold text-[16px]" style={{ color: '#0d0d0f' }}>{conversation.name}</h4>
                  {conversation.description && <p className="text-[13px] italic mt-1" style={{ color: '#6e6e73' }}>{conversation.description}</p>}
                  <p className="text-[12px] mt-1" style={{ color: '#aeaeb2' }}>{members.length} membros</p>
                </div>
                <div style={{ height: '1px', background: '#e8e8ec' }} />
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] mb-2" style={{ color: '#aeaeb2' }}>MEMBROS</p>
                  <div className="space-y-1">
                    {members.map((m) => m && (
                      <div key={m.id} className="flex items-center gap-2 py-1.5 px-1 rounded-lg hover:bg-[#f5f5f7] transition-colors">
                        <div className="relative">
                          <div className="h-8 w-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold" style={{ background: m.avatarBg }}>
                            {m.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </div>
                          {m.status === 'online' && (
                            <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full" style={{ background: '#34c759', border: '2px solid #ffffff' }} />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-semibold truncate" style={{ color: '#0d0d0f' }}>{m.name}</p>
                          <p className="text-[11px] truncate" style={{ color: '#aeaeb2' }}>{m.role}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center">
                <div className="h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-2 text-white text-lg font-bold" style={{ background: otherUser?.avatarBg || '#374151' }}>
                  {otherUser?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <h4 className="font-bold text-[14px]" style={{ color: '#0d0d0f' }}>{otherUser?.name}</h4>
                <p className="text-[12px]" style={{ color: '#aeaeb2' }}>{otherUser?.role}</p>
                <p className="text-[12px] mt-1" style={{ color: otherUser?.status === 'online' ? '#34c759' : '#aeaeb2' }}>
                  {otherUser?.status === 'online' ? '● Online agora' : otherUser?.status === 'away' ? '● Ausente' : '● Offline'}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'files' && (
          <div className="p-4">
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-10 w-10 rounded-xl flex items-center justify-center mb-3" style={{ background: '#f5f5f7' }}>
                <FileText className="h-5 w-5" style={{ color: '#aeaeb2' }} />
              </div>
              <p className="text-[13px] font-medium" style={{ color: '#6e6e73' }}>Nenhum arquivo compartilhado ainda</p>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="p-4">
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-10 w-10 rounded-xl flex items-center justify-center mb-3" style={{ background: '#f5f5f7' }}>
                <CheckSquare className="h-5 w-5" style={{ color: '#aeaeb2' }} />
              </div>
              <p className="text-[13px] font-medium" style={{ color: '#6e6e73' }}>Nenhuma tarefa criada</p>
              <p className="text-[11px] mt-1" style={{ color: '#aeaeb2' }}>Crie tarefas a partir das mensagens</p>
            </div>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
