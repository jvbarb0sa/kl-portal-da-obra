import { Megaphone, Building2, User } from 'lucide-react';
import { ChatConversation, formatMessageTime, getUserById } from './chatMockData';
import { UserAvatar } from '@/components/UserAvatar';

interface ConversationItemProps {
  conversation: ChatConversation;
  isActive: boolean;
  onClick: () => void;
}

function ConversationIcon({ conversation }: { conversation: ChatConversation }) {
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
  // Direct — show other user's avatar
  const otherUser = getUserById(conversation.members.find((m) => m !== 'u1') || '');
  return (
    <div className="relative">
      <UserAvatar name={otherUser?.name} className="h-10 w-10 rounded-full" initialsClassName="text-xs" />
      {otherUser?.online && (
        <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-green-500 border-2 border-card" />
      )}
    </div>
  );
}

export function ConversationItem({ conversation, isActive, onClick }: ConversationItemProps) {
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
      <ConversationIcon conversation={conversation} />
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
