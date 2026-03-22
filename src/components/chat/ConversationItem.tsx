import { Megaphone, Building2 } from 'lucide-react';
import { ChatConversation, formatMessageTime } from '@/hooks/useChatData';
import { UserAvatar } from '@/components/UserAvatar';

interface ConversationItemProps {
  conversation: ChatConversation;
  isActive: boolean;
  onClick: () => void;
  currentUserId: string;
}

function ConversationIcon({ conversation, currentUserId }: { conversation: ChatConversation; currentUserId: string }) {
  if (conversation.type === 'channel') {
    return (
      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
        <Megaphone className="h-5 w-5 text-primary" />
      </div>
    );
  }
  if (conversation.type === 'group') {
    return (
      <div className="h-10 w-10 rounded-full bg-[hsl(var(--navy))]/10 flex items-center justify-center flex-shrink-0">
        <Building2 className="h-5 w-5 text-[hsl(var(--navy))]" />
      </div>
    );
  }
  const other = conversation.members.find((m) => m.userId !== currentUserId);
  return (
    <UserAvatar avatarUrl={other?.avatarUrl} name={other?.profileName} className="h-10 w-10 rounded-full" initialsClassName="text-xs" />
  );
}

export function ConversationItem({ conversation, isActive, onClick, currentUserId }: ConversationItemProps) {
  const lastTime = conversation.lastMessage
    ? formatMessageTime(conversation.lastMessage.timestamp)
    : '';

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-3 text-left transition-colors rounded-md ${
        isActive
          ? 'bg-[hsl(var(--navy))]/8 border-l-[3px] border-primary'
          : 'hover:bg-muted/50'
      }`}
    >
      <ConversationIcon conversation={conversation} currentUserId={currentUserId} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <span className={`text-sm truncate ${isActive ? 'font-semibold text-foreground' : 'font-medium text-foreground'}`}>
            {conversation.name}
          </span>
          <span className="text-[10px] text-muted-foreground flex-shrink-0 ml-2">{lastTime}</span>
        </div>
        {conversation.lastMessage && (
          <div className="flex items-center justify-between mt-0.5">
            <p className="text-[12px] text-muted-foreground truncate">
              {conversation.type !== 'direct' && (
                <span className="font-medium">{conversation.lastMessage.senderName}: </span>
              )}
              {conversation.lastMessage.content}
            </p>
            {conversation.unreadCount > 0 && (
              <span className="ml-2 flex-shrink-0 bg-primary text-primary-foreground text-[10px] font-bold rounded-full h-5 min-w-[20px] px-1.5 flex items-center justify-center">
                {conversation.unreadCount}
              </span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
