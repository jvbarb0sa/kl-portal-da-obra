import { useRef, useEffect, useState } from 'react';
import { Search, MoreVertical, Users, Loader2 } from 'lucide-react';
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
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {isGroup ? (
            <div className="h-9 w-9 rounded-full bg-[hsl(var(--navy))]/10 flex items-center justify-center flex-shrink-0">
              <Users className="h-4 w-4 text-[hsl(var(--navy))]" />
            </div>
          ) : (
            <UserAvatar avatarUrl={otherMember?.avatarUrl} name={otherMember?.profileName} className="h-9 w-9 rounded-full" initialsClassName="text-[10px]" />
          )}
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-foreground truncate">{conversation.name}</h3>
            {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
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
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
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
