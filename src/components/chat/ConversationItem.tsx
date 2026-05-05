import { ChatConversation, formatMessageTime } from '@/hooks/useChatData';
import { UserAvatar } from '@/components/UserAvatar';
import { AtSign, HardHat, Hash, Pin } from 'lucide-react';

interface ConversationItemProps {
  conversation: ChatConversation;
  isActive: boolean;
  onClick: () => void;
  currentUserId: string;
  onlineUsers?: Set<string>;
}

function ConversationIcon({ conversation, currentUserId, onlineUsers }: { conversation: ChatConversation; currentUserId: string; onlineUsers?: Set<string> }) {
  if (conversation.type === 'channel') {
    return (
      <div
        className="h-[44px] w-[44px] rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: 'linear-gradient(135deg, #e8472a, #d03d22)' }}
      >
        <Hash className="h-[18px] w-[18px] text-white" />
      </div>
    );
  }
  if (conversation.type === 'group') {
    return (
      <div
        className="h-[44px] w-[44px] rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: 'linear-gradient(135deg, hsl(var(--navy)), hsl(var(--navy-light)))' }}
      >
        <HardHat className="h-[18px] w-[18px] text-white/90" />
      </div>
    );
  }
  const other = conversation.members.find((m) => m.userId !== currentUserId);
  const isOnline = other ? onlineUsers?.has(other.userId) : false;
  return (
    <div className="relative">
      <UserAvatar avatarUrl={other?.avatarUrl} name={other?.profileName} className="h-[44px] w-[44px] rounded-xl" initialsClassName="text-xs" />
      <div
        className="absolute -bottom-0.5 -right-0.5 h-[11px] w-[11px] rounded-full ring-[2.5px] ring-background"
        style={{ background: isOnline ? '#34c759' : 'hsl(var(--muted-foreground) / 0.25)' }}
      />
    </div>
  );
}

export function ConversationItem({ conversation, isActive, onClick, currentUserId, onlineUsers }: ConversationItemProps) {
  const lastTime = conversation.lastMessage
    ? formatMessageTime(conversation.lastMessage.timestamp)
    : '';

  const lastMsg = conversation.lastMessage;

  let preview = '';
  if (lastMsg) {
    const isMineMsg = lastMsg.senderId === currentUserId;
    const prefix = conversation.type !== 'direct'
      ? `${isMineMsg ? 'Você' : lastMsg.senderName}: `
      : isMineMsg ? 'Você: ' : '';
    if (lastMsg.type === 'image') preview = `${prefix}📷 Imagem`;
    else if (lastMsg.type === 'pdf') preview = `${prefix}📄 PDF`;
    else if (lastMsg.type === 'file') preview = `${prefix}📎 Arquivo`;
    else if (lastMsg.type === 'audio') preview = `${prefix}🎤 Áudio`;
    else preview = `${prefix}${lastMsg.content}`;
  }

  const hasUnread = conversation.unreadCount > 0;
  const mentionCount = conversation.mentionCount || 0;
  const hasMention = mentionCount > 0;

  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 text-left transition-all duration-150 mx-1.5 rounded-xl relative group ${
        isActive
          ? 'bg-primary/[0.07] shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.12)]'
          : 'hover:bg-muted/60'
      }`}
      style={{ padding: '10px 12px', width: 'calc(100% - 12px)' }}
    >
      {/* Active indicator bar */}
      {isActive && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-7 rounded-r-full bg-primary" />
      )}

      <ConversationIcon conversation={conversation} currentUserId={currentUserId} onlineUsers={onlineUsers} />

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className={`text-[13.5px] truncate ${hasUnread ? 'font-semibold text-foreground' : 'font-medium text-foreground/90'}`}
            >
              {conversation.name}
            </span>
            {conversation.isPinned && (
              <Pin className="h-2.5 w-2.5 text-muted-foreground/30 shrink-0 rotate-45" />
            )}
          </div>
          <span className={`text-[11px] flex-shrink-0 tabular-nums ${hasUnread ? 'text-primary font-semibold' : 'text-muted-foreground/50'}`}>
            {lastTime}
          </span>
        </div>
        {lastMsg && (
          <div className="flex items-center gap-1.5 mt-0.5">
            <p className={`text-[12.5px] truncate flex-1 ${hasUnread ? 'text-foreground/70 font-medium' : 'text-muted-foreground/55'}`}>
              {preview}
            </p>
            {hasMention && (
              <div
                className="flex-shrink-0 flex items-center justify-center gap-0.5 rounded-[6px] bg-status-warning text-background"
                style={{ minWidth: '24px', height: '20px', padding: '0 5px' }}
                title={`${mentionCount} menção${mentionCount > 1 ? 'es' : ''} para você`}
              >
                <AtSign className="h-2.5 w-2.5" strokeWidth={3} />
                <span className="font-mono-data text-[10px] font-bold">{mentionCount}</span>
              </div>
            )}
            {hasUnread && !hasMention && (
              <div
                className="flex-shrink-0 flex items-center justify-center rounded-[6px] bg-destructive"
                style={{ minWidth: '20px', height: '20px', padding: '0 5px' }}
              >
                <span className="font-mono-data text-[10px] font-bold text-destructive-foreground">{conversation.unreadCount}</span>
              </div>
            )}
            {hasUnread && hasMention && conversation.unreadCount > mentionCount && (
              <div
                className="flex-shrink-0 flex items-center justify-center rounded-[6px] bg-muted text-muted-foreground border border-border"
                style={{ minWidth: '20px', height: '20px', padding: '0 5px' }}
              >
                <span className="font-mono-data text-[10px] font-bold">{conversation.unreadCount}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
