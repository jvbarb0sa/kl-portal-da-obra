import { useRef, useEffect, useState } from 'react';
import { Search, MoreVertical, Users, Loader2, Pin, HardHat, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatConversation, ChatMessage, formatMessageDate } from '@/hooks/useChatData';
import { MessageBubble } from './MessageBubble';
import { DateSeparator } from './DateSeparator';
import { ChatInput } from './ChatInput';
import { ChatEmptyState } from './ChatEmptyState';
import { UserAvatar } from '@/components/UserAvatar';

interface ChatAreaProps {
  conversation: ChatConversation;
  messages: ChatMessage[];
  onToggleInfo: () => void;
  onSendMessage: (content: string) => void;
  onSendFile: (file: File, caption?: string) => void;
  currentUserId: string;
  loading?: boolean;
}

export function ChatArea({ conversation, messages, onToggleInfo, onSendMessage, onSendFile, currentUserId, loading }: ChatAreaProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // Group messages by date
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

  const isGroup = conversation.type !== 'direct';
  const otherMember = !isGroup ? conversation.members.find((m) => m.userId !== currentUserId) : null;

  const subtitle = isGroup
    ? `${conversation.members.length} membros`
    : '';

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full">
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 shrink-0"
        style={{
          height: '56px',
          background: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          zIndex: 10,
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          {isGroup ? (
            <div
              className="h-[38px] w-[38px] rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'hsl(220 45% 96%)' }}
            >
              <HardHat className="h-[18px] w-[18px]" style={{ color: '#1a2b5e' }} />
            </div>
          ) : (
            <UserAvatar
              avatarUrl={otherMember?.avatarUrl}
              name={otherMember?.profileName}
              className="h-[38px] w-[38px] rounded-full"
              initialsClassName="text-[11px]"
            />
          )}
          <div className="min-w-0">
            <h3 className="text-[15px] font-bold truncate" style={{ color: '#0a0f1e' }}>
              {conversation.name}
            </h3>
            {subtitle && (
              <p className="text-[12px]" style={{ color: '#718096' }}>{subtitle}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="h-[34px] w-[34px] rounded-lg flex items-center justify-center transition-colors"
            style={{ color: '#4a5568' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#f0f2f5';
              e.currentTarget.style.color = '#1a2b5e';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = '#4a5568';
            }}
          >
            <Search className="h-[18px] w-[18px]" />
          </button>
          <button
            onClick={onToggleInfo}
            className="h-[34px] w-[34px] rounded-lg flex items-center justify-center transition-colors"
            style={{ color: '#4a5568' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#f0f2f5';
              e.currentTarget.style.color = '#1a2b5e';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = '#4a5568';
            }}
          >
            <Users className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      {/* Search bar */}
      {searchOpen && (
        <div
          className="flex items-center gap-2 px-4 py-2 transition-all"
          style={{ background: '#ffffff', borderBottom: '1px solid #e2e8f0' }}
        >
          <Search className="h-4 w-4 flex-shrink-0" style={{ color: '#718096' }} />
          <input
            type="text"
            placeholder="Buscar nesta conversa..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-[13px]"
            style={{ color: '#1e2a3a' }}
            autoFocus
          />
          <button onClick={() => { setSearchOpen(false); setSearchQuery(''); }}>
            <X className="h-4 w-4" style={{ color: '#718096' }} />
          </button>
        </div>
      )}

      {/* Messages */}
      <ScrollArea className="flex-1" style={{ background: '#f0f2f5' }}>
        <div className="px-5 py-4 min-h-full">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-5 w-5 animate-spin" style={{ color: '#718096' }} />
            </div>
          ) : messages.length === 0 ? (
            <ChatEmptyState type="no-messages" />
          ) : (
            groupedMessages.map((group) => (
              <div key={group.date}>
                <DateSeparator label={formatMessageDate(group.date)} />
                {group.messages.map((msg, idx) => {
                  const prev = idx > 0 ? group.messages[idx - 1] : null;
                  const isConsecutive = prev?.senderId === msg.senderId && prev?.type !== 'system' && msg.type !== 'system';
                  return (
                    <MessageBubble
                      key={msg.id}
                      message={msg}
                      showSender={isGroup}
                      isConsecutive={isConsecutive}
                      currentUserId={currentUserId}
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
