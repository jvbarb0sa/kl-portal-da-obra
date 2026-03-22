import { useRef, useEffect, useState } from 'react';
import { Search, MoreVertical, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatConversation, ChatMessage, getUserById, formatMessageDate, CURRENT_USER_ID } from './chatMockData';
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
}

export function ChatArea({ conversation, messages, onToggleInfo, onSendMessage }: ChatAreaProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);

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
  const otherUser = !isGroup ? getUserById(conversation.members.find((m) => m !== CURRENT_USER_ID) || '') : null;

  // Header subtitle
  const subtitle = isGroup
    ? `${conversation.members.length} membros`
    : otherUser?.online
    ? 'online'
    : otherUser?.lastSeen
    ? `visto às ${new Date(otherUser.lastSeen).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
    : '';

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {isGroup ? (
            <div className="h-9 w-9 rounded-full bg-[hsl(var(--navy))]/10 flex items-center justify-center flex-shrink-0">
              <Users className="h-4 w-4 text-[hsl(var(--navy))]" />
            </div>
          ) : (
            <div className="relative">
              <UserAvatar name={otherUser?.name} className="h-9 w-9 rounded-full" initialsClassName="text-[10px]" />
              {otherUser?.online && (
                <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-card" />
              )}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-foreground truncate">{conversation.name}</h3>
            <p className="text-[11px] text-muted-foreground">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSearchOpen(!searchOpen)}>
            <Search className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onToggleInfo}>
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 bg-background">
        <div className="px-4 py-2 min-h-full">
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
                    <MessageBubble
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
      <ChatInput onSend={onSendMessage} />
    </div>
  );
}
