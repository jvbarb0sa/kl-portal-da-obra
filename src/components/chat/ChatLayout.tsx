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

  // Build conversation list data for ConversationListMock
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
          <div className="flex items-center gap-3 px-3 py-2 shrink-0 bg-white" style={{ borderBottom: '1px solid #e2e8f0' }}>
            <button onClick={() => setMobileView('list')} className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ color: '#1a2b5e' }}>
              <ArrowLeft className="h-5 w-5" />
            </button>
            {activeConversation.type === 'channel' ? (
              <div className="h-8 w-8 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #e8472a, #d03d22)' }}>
                <Hash className="h-4 w-4 text-white" />
              </div>
            ) : isGroup ? (
              <div className="h-8 w-8 rounded-full flex items-center justify-center" style={{ background: '#122044' }}>
                <HardHat className="h-4 w-4 text-white" />
              </div>
            ) : (
              <div className="h-8 w-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold" style={{ background: otherUser?.avatarBg || '#374151' }}>
                {otherUser?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h3 className="text-[14px] font-bold truncate" style={{ color: '#0a0f1e' }}>
                {getConversationDisplayName(activeConversation, CURRENT_USER_ID)}
              </h3>
            </div>
            <button onClick={() => setMobileView('info')} className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ color: '#4a5568' }}>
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
          <div className="flex items-center gap-2 px-3 py-2 shrink-0 bg-white" style={{ borderBottom: '1px solid #e2e8f0' }}>
            <button onClick={() => setMobileView('chat')} className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ color: '#1a2b5e' }}>
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h3 className="text-[14px] font-bold" style={{ color: '#0a0f1e' }}>Detalhes</h3>
          </div>
          <ChatInfoPanelMock conversation={activeConversation} onClose={() => setMobileView('chat')} />
        </div>
      );
    }

    return (
      <div className="h-[calc(100dvh-8rem)]">
        <ConversationListMock
          conversations={sortedConvs}
          activeId={activeId}
          onSelect={handleSelect}
          localMessages={localMessages}
        />
      </div>
    );
  }

  // ─── DESKTOP — 3 columns, fills entire content area ───
  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* Left panel — conversation list */}
      <div className="w-[280px] flex-shrink-0 h-full">
        <ConversationListMock
          conversations={sortedConvs}
          activeId={activeId}
          onSelect={handleSelect}
          localMessages={localMessages}
        />
      </div>

      {/* Center — messages */}
      {activeConversation ? (
        <ChatAreaMock
          conversation={activeConversation}
          messages={messages}
          onToggleInfo={() => setInfoPanelOpen(!infoPanelOpen)}
          onSendMessage={handleSendMessage}
          onSendFile={handleSendFile}
        />
      ) : (
        <div className="flex-1 min-w-0">
          <ChatEmptyState type="no-selection" />
        </div>
      )}

      {/* Right panel — info */}
      {infoPanelOpen && activeConversation && (
        <div className="w-[280px] flex-shrink-0 h-full">
          <ChatInfoPanelMock conversation={activeConversation} onClose={() => setInfoPanelOpen(false)} />
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   INLINE SUB-COMPONENTS using mock data
   ════════════════════════════════════════════════════════════ */

// ── Conversation List (Mock) ──
import { Search, SquarePen, Loader2, Pin } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

type Filter = 'all' | 'groups' | 'direct' | 'pinned';

function ConversationListMock({
  conversations, activeId, onSelect, localMessages,
}: {
  conversations: MockConversation[];
  activeId: string;
  onSelect: (id: string) => void;
  localMessages: MockMessage[];
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = conversations.filter((c) => {
    const name = getConversationDisplayName(c, CURRENT_USER_ID);
    if (search && !name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'groups') return c.type === 'group';
    if (filter === 'direct') return c.type === 'direct';
    if (filter === 'pinned') return c.isPinned;
    return true;
  });

  const channels = filtered.filter((c) => c.type === 'channel');
  const groups = filtered.filter((c) => c.type === 'group');
  const directs = filtered.filter((c) => c.type === 'direct');

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: 'Todos' },
    { key: 'groups', label: 'Grupos' },
    { key: 'direct', label: 'Direto' },
    { key: 'pinned', label: '📌 Fixados' },
  ];

  const currentUser = getUserById(CURRENT_USER_ID);

  function getLastMsg(convId: string) {
    const msgs = localMessages.filter((m) => m.conversationId === convId);
    return msgs[msgs.length - 1];
  }

  return (
    <div className="w-full h-full flex flex-col overflow-hidden" style={{ background: '#0c1631' }}>
      {/* Header */}
      <div style={{ padding: '16px 16px 12px' }}>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[16px] font-bold text-white">Mensagens</h2>
          <button
            className="h-7 w-7 rounded-lg flex items-center justify-center transition-colors"
            style={{ background: 'rgba(255,255,255,0.08)' }}
            title="Nova conversa"
          >
            <SquarePen className="h-3.5 w-3.5 text-white/70" />
          </button>
        </div>

        {/* User row */}
        <div className="flex items-center gap-2" style={{ padding: '0 0 12px' }}>
          <div className="relative">
            <div className="h-7 w-7 rounded-full flex items-center justify-center text-white text-[9px] font-bold" style={{ background: currentUser?.avatarBg }}>
              {currentUser?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full" style={{ background: '#10b981', border: '2px solid #0c1631' }} />
          </div>
          <p className="text-[13px] font-medium truncate" style={{ color: 'hsl(218 40% 86%)' }}>
            {currentUser?.name}
          </p>
        </div>
      </div>

      {/* Search */}
      <div style={{ margin: '0 12px 10px' }}>
        <div className="flex items-center rounded-lg transition-colors"
          style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.08)', height: '34px', padding: '0 10px', gap: '8px' }}>
          <Search className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'rgba(255,255,255,0.3)' }} />
          <input
            type="text" placeholder="Buscar conversa..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none outline-none w-full text-[12px] placeholder:text-white/30 text-white/80"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex overflow-x-auto" style={{ gap: '6px', padding: '0 12px 10px', scrollbarWidth: 'none' }}>
        {filters.map((f) => (
          <button
            key={f.key} onClick={() => setFilter(f.key)}
            className="whitespace-nowrap transition-all flex items-center justify-center"
            style={{
              height: '26px',
              padding: '0 12px',
              borderRadius: '13px',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              ...(filter === f.key
                ? { background: '#e8472a', color: '#ffffff', border: 'none', boxShadow: '0 2px 8px rgba(232,71,42,0.35)' }
                : { background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.45)', border: '1px solid rgba(255,255,255,0.1)' }
              ),
            }}
            onMouseEnter={(e) => { if (filter !== f.key) { e.currentTarget.style.background = 'rgba(255,255,255,0.11)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; } }}
            onMouseLeave={(e) => { if (filter !== f.key) { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = 'rgba(255,255,255,0.45)'; } }}
          >{f.label}</button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
        <style>{`.chat-list-scroll::-webkit-scrollbar { width: 0; display: none; }`}</style>
        <div className="chat-list-scroll pb-2">
          {channels.length > 0 && channels.map((c) => (
            <ConvItem key={c.id} conv={c} isActive={activeId === c.id} onClick={() => onSelect(c.id)} lastMsg={getLastMsg(c.id)} />
          ))}

          {groups.length > 0 && filter !== 'direct' && (
            <>
              <div style={{ margin: '0 14px', borderTop: '1px solid rgba(255,255,255,0.06)' }} />
              <p className="uppercase" style={{ padding: '12px 14px 5px', fontSize: '9px', fontWeight: 800, letterSpacing: '0.1em', color: 'rgba(255,255,255,0.2)' }}>
                GRUPOS DE OBRA
              </p>
              {groups.map((c) => (
                <ConvItem key={c.id} conv={c} isActive={activeId === c.id} onClick={() => onSelect(c.id)} lastMsg={getLastMsg(c.id)} />
              ))}
            </>
          )}

          {directs.length > 0 && filter !== 'groups' && (
            <>
              <div style={{ margin: '0 14px', borderTop: '1px solid rgba(255,255,255,0.06)' }} />
              <p className="uppercase" style={{ padding: '12px 14px 5px', fontSize: '9px', fontWeight: 800, letterSpacing: '0.1em', color: 'rgba(255,255,255,0.2)' }}>
                DIRETO
              </p>
              {directs.map((c) => (
                <ConvItem key={c.id} conv={c} isActive={activeId === c.id} onClick={() => onSelect(c.id)} lastMsg={getLastMsg(c.id)} />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Single Conversation Item ──
function ConvItem({ conv, isActive, onClick, lastMsg }: {
  conv: MockConversation; isActive: boolean; onClick: () => void; lastMsg?: MockMessage;
}) {
  const isChannel = conv.type === 'channel';
  const displayName = getConversationDisplayName(conv, CURRENT_USER_ID);
  const time = lastMsg ? formatMessageTime(lastMsg.createdAt) : '';
  const unread = conv.memberIds.includes(CURRENT_USER_ID)
    ? (lastMsg && !lastMsg.readBy.includes(CURRENT_USER_ID) && lastMsg.senderId !== CURRENT_USER_ID ? 1 : 0)
    : 0;

  let preview = '';
  if (lastMsg && lastMsg.type !== 'system') {
    const sender = getUserById(lastMsg.senderId);
    const prefix = conv.type !== 'direct' ? `${sender?.name || 'Alguém'}: ` : '';
    if (lastMsg.type === 'image') preview = `${prefix}📎 Imagem`;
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
    <button
      onClick={onClick}
      className="w-full flex items-center text-left transition-all duration-100"
      style={{
        padding: isActive ? '10px 14px 10px 11px' : '10px 14px',
        height: '58px',
        gap: '10px',
        background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent',
        borderLeft: isActive ? '3px solid #e8472a' : '3px solid transparent',
      }}
      onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
      onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
    >
      {/* Avatar */}
      {conv.type === 'channel' ? (
        <div className="flex items-center justify-center flex-shrink-0" style={{ height: '38px', width: '38px', borderRadius: '10px', background: '#e8472a' }}>
          <Hash className="h-4 w-4 text-white" />
        </div>
      ) : conv.type === 'group' ? (
        <div className="flex items-center justify-center flex-shrink-0" style={{ height: '38px', width: '38px', borderRadius: '10px', background: '#122044' }}>
          <svg className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
        </div>
      ) : (
        <div className="relative flex-shrink-0">
          <div className="rounded-full flex items-center justify-center text-white text-[11px] font-bold" style={{ height: '38px', width: '38px', background: otherUser?.avatarBg || '#374151' }}>
            {otherUser?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          {otherUser?.status === 'online' && (
            <div className="absolute rounded-full" style={{ bottom: 0, right: 0, height: '8px', width: '8px', background: '#10b981', border: '2px solid #0c1631' }} />
          )}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-semibold truncate" style={{ color: 'rgba(255,255,255,0.9)' }}>{displayName}</span>
          <span className="text-[10px] flex-shrink-0 ml-2" style={{ color: 'rgba(255,255,255,0.3)' }}>{time}</span>
        </div>
        {preview && (
          <div className="flex items-center justify-between mt-0.5">
            <p className="text-[12px] truncate" style={{ color: 'rgba(255,255,255,0.35)' }}>{preview}</p>
            {unread > 0 && (
              <span className="ml-2 flex-shrink-0 text-[10px] font-bold rounded-full flex items-center justify-center" style={{ background: '#e8472a', color: '#fff', height: '20px', minWidth: '20px', padding: '0 5px' }}>
                {unread}
              </span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}

// ── Chat Area (Mock) ──
import { Search as SearchIcon, MoreVertical, X, Loader2 as Loader } from 'lucide-react';
import { ChatInput } from './ChatInput';
import { DateSeparator } from './DateSeparator';
import { formatMessageDate } from './chatMockData';

function ChatAreaMock({
  conversation, messages, onToggleInfo, onSendMessage, onSendFile,
}: {
  conversation: MockConversation;
  messages: MockMessage[];
  onToggleInfo: () => void;
  onSendMessage: (content: string) => void;
  onSendFile: (file: File, caption?: string) => void;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const isGroup = conversation.type !== 'direct';
  const displayName = getConversationDisplayName(conversation, CURRENT_USER_ID);
  const subtitle = isGroup ? `${conversation.memberIds.length} membros` : '';

  const otherUser = !isGroup
    ? getUserById(conversation.memberIds.find((id) => id !== CURRENT_USER_ID) || '')
    : null;

  // Group messages by date
  const groupedMessages: { date: string; messages: MockMessage[] }[] = [];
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

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 shrink-0"
        style={{ height: '56px', background: '#ffffff', borderBottom: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', zIndex: 10 }}>
        <div className="flex items-center gap-3 min-w-0">
          {conversation.type === 'channel' ? (
            <div className="h-[38px] w-[38px] rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #e8472a, #d03d22)' }}>
              <Hash className="h-[18px] w-[18px] text-white" />
            </div>
          ) : isGroup ? (
            <div className="h-[38px] w-[38px] rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'hsl(220 45% 96%)' }}>
              <HardHat className="h-[18px] w-[18px]" style={{ color: '#1a2b5e' }} />
            </div>
          ) : (
            <div className="h-[38px] w-[38px] rounded-full flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0" style={{ background: otherUser?.avatarBg || '#374151' }}>
              {otherUser?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-[15px] font-bold truncate" style={{ color: '#0a0f1e' }}>{displayName}</h3>
            {subtitle && <p className="text-[12px]" style={{ color: '#718096' }}>{subtitle}</p>}
            {!isGroup && otherUser && (
              <p className="text-[12px]" style={{ color: otherUser.status === 'online' ? '#10b981' : '#718096' }}>
                {otherUser.status === 'online' ? 'online' : otherUser.status === 'away' ? 'ausente' : 'offline'}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setSearchOpen(!searchOpen)}
            className="h-[34px] w-[34px] rounded-lg flex items-center justify-center transition-colors hover:bg-[#f0f2f5]" style={{ color: '#4a5568' }}>
            <SearchIcon className="h-[18px] w-[18px]" />
          </button>
          <button onClick={onToggleInfo}
            className="h-[34px] w-[34px] rounded-lg flex items-center justify-center transition-colors hover:bg-[#f0f2f5]" style={{ color: '#4a5568' }}>
            <MoreVertical className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      {/* Search bar */}
      {searchOpen && (
        <div className="flex items-center gap-2 px-4 py-2 bg-white" style={{ borderBottom: '1px solid #e2e8f0' }}>
          <SearchIcon className="h-4 w-4 flex-shrink-0" style={{ color: '#718096' }} />
          <input type="text" placeholder="Buscar nesta conversa..." value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-[13px]" style={{ color: '#1e2a3a' }} autoFocus />
          <button onClick={() => { setSearchOpen(false); setSearchQuery(''); }}>
            <X className="h-4 w-4" style={{ color: '#718096' }} />
          </button>
        </div>
      )}

      {/* Pinned message banner */}
      {conversation.pinnedMessage && (
        <div className="mx-4 mt-3 px-3.5 py-2 rounded-lg flex items-center gap-2"
          style={{ background: '#eef3fb', border: '1px solid #c8d8ef' }}>
          <Pin className="h-3.5 w-3.5 flex-shrink-0" style={{ color: '#1a2b5e' }} />
          <span className="text-[12px] font-medium truncate" style={{ color: '#1a2b5e' }}>{conversation.pinnedMessage}</span>
        </div>
      )}

      {/* Messages */}
      <ScrollArea className="flex-1" style={{ background: '#f0f2f5' }}>
        <div className="px-5 py-4 min-h-full">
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
                    <MockMessageBubble
                      key={msg.id}
                      message={msg}
                      showSender={isGroup}
                      isConsecutive={isConsecutive}
                    />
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
import { Check, CheckCheck, FileText, Download, Smile, Reply, MoreHorizontal, Image as ImageIcon } from 'lucide-react';

function MockMessageBubble({ message, showSender, isConsecutive }: {
  message: MockMessage; showSender: boolean; isConsecutive: boolean;
}) {
  const [lightbox, setLightbox] = useState(false);
  const [hovered, setHovered] = useState(false);
  const isMine = message.senderId === CURRENT_USER_ID;
  const time = formatMessageTime(message.createdAt);
  const sender = getUserById(message.senderId);
  const isRead = message.readBy.length > 1;

  if (message.type === 'system') {
    return (
      <div className="flex justify-center my-3">
        <span className="text-[11px] italic px-4 py-1.5 rounded-full" style={{ color: '#a0aec0', background: 'rgba(0,0,0,0.04)' }}>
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
      case 'dwg': case 'dxf': return { color: '#3b82f6' };
      case 'xlsx': case 'xls': return { color: '#16a34a' };
      case 'zip': case 'rar': return { color: '#f59e0b' };
      default: return { color: '#8b5cf6' };
    }
  }

  const fileColor = getFileIcon(message.fileName).color;

  return (
    <>
      <div
        className={`flex ${isMine ? 'justify-end' : 'justify-start'} ${isConsecutive ? 'mt-[3px]' : 'mt-4'} group relative`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className={`flex gap-2 max-w-[65%] ${isMine ? 'flex-row-reverse' : ''}`}>
          {/* Avatar */}
          {showSender && !isMine && !isConsecutive ? (
            <div className="h-8 w-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold mt-0.5 flex-shrink-0"
              style={{ background: sender?.avatarBg || '#374151' }}>
              {sender?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
          ) : showSender && !isMine ? (
            <div className="w-8 flex-shrink-0" />
          ) : null}

          <div className="min-w-[80px]">
            {showSender && !isMine && !isConsecutive && (
              <p className="text-[12px] font-bold mb-1 ml-1" style={{ color: '#1a2b5e' }}>
                {sender?.name}
              </p>
            )}

            <div className="relative px-3 py-2"
              style={isMine
                ? { background: 'linear-gradient(145deg, #1a2b5e 0%, #243d7a 100%)', borderRadius: '16px 2px 16px 16px', boxShadow: '0 2px 8px rgba(26,43,94,0.28), 0 1px 2px rgba(26,43,94,0.15)', color: '#ffffff' }
                : { background: '#ffffff', borderRadius: '2px 16px 16px 16px', boxShadow: '0 1px 2px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.04)', color: '#1e2a3a' }
              }>

              {/* Image placeholder */}
              {message.type === 'image' && (
                <div className="mb-1.5 -mx-1 -mt-0.5">
                  {message.fileUrl ? (
                    <div className="relative rounded-[10px] overflow-hidden cursor-pointer" onClick={() => setLightbox(true)}>
                      <div className="w-[280px] h-[200px] flex items-center justify-center rounded-[10px]" style={{ background: '#e2e8f0' }}>
                        <ImageIcon className="h-10 w-10" style={{ color: '#a0aec0' }} />
                      </div>
                    </div>
                  ) : null}
                </div>
              )}

              {/* PDF / File */}
              {(message.type === 'pdf' || message.type === 'file') && (
                <div className="flex items-center gap-3 p-2.5 rounded-[10px] mb-1.5"
                  style={{ background: isMine ? 'rgba(255,255,255,0.1)' : '#f7f9fc' }}>
                  <div className="h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${fileColor}15` }}>
                    <FileText className="h-5 w-5" style={{ color: fileColor }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold truncate" style={{ color: isMine ? '#ffffff' : '#0a0f1e' }}>{message.fileName}</p>
                    <p className="text-[11px]" style={{ color: isMine ? 'rgba(255,255,255,0.5)' : '#718096' }}>{message.fileSize}</p>
                  </div>
                  <button className="p-1.5 rounded-md transition-colors" style={{ color: isMine ? 'rgba(255,255,255,0.6)' : '#718096' }}>
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Text */}
              {message.content && (
                <p className="text-[14px] whitespace-pre-wrap break-words" style={{ lineHeight: '1.55' }}>
                  {message.content}
                </p>
              )}

              {/* Footer */}
              <div className="flex items-center justify-end gap-1 mt-1">
                <span className="text-[10px] font-medium" style={{ color: isMine ? 'rgba(255,255,255,0.5)' : '#a0aec0' }}>{time}</span>
                {isMine && (
                  isRead
                    ? <CheckCheck className="h-3.5 w-3.5" style={{ color: '#93c5fd' }} />
                    : <Check className="h-3.5 w-3.5" style={{ color: 'rgba(255,255,255,0.4)' }} />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Hover toolbar */}
        {hovered && (
          <div className={`absolute top-0 ${isMine ? 'left-0 -translate-x-full mr-1' : 'right-0 translate-x-full ml-1'} flex items-center gap-1 px-1.5 py-1 rounded-full z-10`}
            style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.12)' }}>
            <button className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-[#f0f2f5]"><Smile className="h-3.5 w-3.5" style={{ color: '#4a5568' }} /></button>
            <button className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-[#f0f2f5]"><Reply className="h-3.5 w-3.5" style={{ color: '#4a5568' }} /></button>
            <button className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-[#f0f2f5]"><Pin className="h-3.5 w-3.5" style={{ color: '#4a5568' }} /></button>
            <button className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-[#f0f2f5]"><MoreHorizontal className="h-3.5 w-3.5" style={{ color: '#4a5568' }} /></button>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && message.fileUrl && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center cursor-pointer" style={{ background: 'rgba(0,0,0,0.92)' }} onClick={() => setLightbox(false)}>
          <div className="w-[280px] h-[200px] flex items-center justify-center rounded-[10px]" style={{ background: '#374151' }}>
            <ImageIcon className="h-16 w-16" style={{ color: '#a0aec0' }} />
          </div>
        </div>
      )}
    </>
  );
}

// ── Info Panel (Mock) ──
import { UserPlus, LogOut as LogOutIcon, CheckSquare } from 'lucide-react';

function ChatInfoPanelMock({ conversation, onClose }: {
  conversation: MockConversation; onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<'details' | 'files' | 'tasks'>('details');
  const isGroup = conversation.type !== 'direct';

  const tabs = [
    { key: 'details' as const, label: 'Detalhes' },
    { key: 'files' as const, label: 'Arquivos' },
    { key: 'tasks' as const, label: 'Tarefas' },
  ];

  const members = conversation.memberIds.map((id) => getUserById(id)).filter(Boolean);
  const otherUser = !isGroup
    ? getUserById(conversation.memberIds.find((id) => id !== CURRENT_USER_ID) || '')
    : null;

  return (
    <div className="w-full h-full flex flex-col bg-white" style={{ borderLeft: '1px solid #e2e8f0' }}>
      {/* Tabs header */}
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid #e2e8f0' }}>
        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className="px-2.5 py-1.5 text-[12px] font-semibold transition-colors"
              style={{ color: activeTab === tab.key ? '#1a2b5e' : '#718096', borderBottom: activeTab === tab.key ? '2px solid #1a2b5e' : '2px solid transparent' }}>
              {tab.label}
            </button>
          ))}
        </div>
        <button onClick={onClose} className="h-7 w-7 rounded-lg flex items-center justify-center transition-colors hover:bg-[#f0f2f5]" style={{ color: '#718096' }}>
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
                    style={{ background: conversation.type === 'channel' ? 'linear-gradient(135deg, #e8472a, #d03d22)' : 'linear-gradient(135deg, #1a2b5e, #243d7a)' }}>
                    {conversation.type === 'channel'
                      ? <Hash className="h-7 w-7 text-white" />
                      : <HardHat className="h-7 w-7 text-white" />
                    }
                  </div>
                  <h4 className="font-bold text-[16px]" style={{ color: '#0a0f1e' }}>{conversation.name}</h4>
                  {conversation.description && (
                    <p className="text-[13px] italic mt-1" style={{ color: '#4a5568' }}>{conversation.description}</p>
                  )}
                  <p className="text-[12px] mt-1" style={{ color: '#718096' }}>{members.length} membros</p>
                </div>

                <div style={{ height: '1px', background: '#e2e8f0' }} />

                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] mb-2" style={{ color: '#a0aec0' }}>MEMBROS</p>
                  <div className="space-y-1">
                    {members.map((m) => m && (
                      <div key={m.id} className="flex items-center gap-2 py-1.5 px-1 rounded-lg hover:bg-[#f7f9fc] transition-colors">
                        <div className="relative">
                          <div className="h-8 w-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold" style={{ background: m.avatarBg }}>
                            {m.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </div>
                          {m.status === 'online' && (
                            <div className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border-[1.5px] border-white" style={{ background: '#10b981' }} />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-semibold truncate" style={{ color: '#0a0f1e' }}>{m.name}</p>
                          <p className="text-[11px] truncate" style={{ color: '#718096' }}>{m.role}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center">
                <div className="h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-2 text-white text-lg font-bold"
                  style={{ background: otherUser?.avatarBg || '#374151' }}>
                  {otherUser?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <h4 className="font-bold text-[14px]" style={{ color: '#0a0f1e' }}>{otherUser?.name}</h4>
                <p className="text-[12px]" style={{ color: '#718096' }}>{otherUser?.role}</p>
                <p className="text-[12px] mt-1" style={{ color: otherUser?.status === 'online' ? '#10b981' : '#718096' }}>
                  {otherUser?.status === 'online' ? '● online' : otherUser?.status === 'away' ? '● ausente' : '● offline'}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'files' && (
          <div className="p-4">
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-10 w-10 rounded-xl flex items-center justify-center mb-3" style={{ background: '#f0f2f5' }}>
                <FileText className="h-5 w-5" style={{ color: '#a0aec0' }} />
              </div>
              <p className="text-[13px] font-medium" style={{ color: '#718096' }}>Nenhum arquivo compartilhado ainda</p>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="p-4">
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-10 w-10 rounded-xl flex items-center justify-center mb-3" style={{ background: '#f0f2f5' }}>
                <CheckSquare className="h-5 w-5" style={{ color: '#a0aec0' }} />
              </div>
              <p className="text-[13px] font-medium mb-1" style={{ color: '#718096' }}>Nenhuma tarefa criada</p>
              <p className="text-[11px]" style={{ color: '#a0aec0' }}>Crie tarefas a partir das mensagens</p>
            </div>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
