import { Hash, HardHat } from 'lucide-react';
import { ChatConversation, formatMessageTime } from '@/hooks/useChatData';
import { UserAvatar } from '@/components/UserAvatar';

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
        className="h-10 w-10 rounded-[10px] flex items-center justify-center flex-shrink-0"
        style={{ background: '#e8472a' }}
      >
        <Hash className="h-[18px] w-[18px] text-white" />
      </div>
    );
  }
  if (conversation.type === 'group') {
    return (
      <div
        className="h-10 w-10 rounded-[10px] flex items-center justify-center flex-shrink-0"
        style={{ background: '#1a2b5e' }}
      >
        <HardHat className="h-[18px] w-[18px] text-white/80" />
      </div>
    );
  }
  const other = conversation.members.find((m) => m.userId !== currentUserId);
  const isOnline = other ? onlineUsers?.has(other.userId) : false;
  return (
    <div className="relative">
      <UserAvatar avatarUrl={other?.avatarUrl} name={other?.profileName} className="h-10 w-10 rounded-full" initialsClassName="text-xs" />
      <div
        className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2"
        style={{ background: isOnline ? '#22c55e' : '#475569', borderColor: '#060d1f' }}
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
    const prefix = conversation.type !== 'direct' ? `${lastMsg.senderName}: ` : '';
    if (lastMsg.type === 'image') preview = `${prefix}📷 Imagem`;
    else if (lastMsg.type === 'pdf') preview = `${prefix}📄 PDF`;
    else if (lastMsg.type === 'file') preview = `${prefix}📎 Arquivo`;
    else if (lastMsg.type === 'audio') preview = `${prefix}🎤 Áudio`;
    else preview = `${prefix}${lastMsg.content}`;
  }

  const hasUnread = conversation.unreadCount > 0;

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 text-left rounded-lg transition-colors duration-100 group ${
        isActive ? 'conversation-item-active' : 'conversation-item-idle'
      }`}
      style={{
        padding: '10px 12px',
        background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent',
      }}
    >
      <ConversationIcon conversation={conversation} currentUserId={currentUserId} onlineUsers={onlineUsers} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[13px] truncate"
            style={{
              color: hasUnread ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.8)',
              fontWeight: hasUnread ? 700 : 500,
            }}
          >
            {conversation.name}
          </span>
          <span className="text-[10px] flex-shrink-0 tabular-nums" style={{ color: 'rgba(255,255,255,0.35)' }}>
            {lastTime}
          </span>
        </div>
        {lastMsg && (
          <div className="flex items-center justify-between gap-2 mt-0.5">
            <p
              className="text-[12px] truncate"
              style={{ color: hasUnread ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.4)' }}
            >
              {preview}
            </p>
            {hasUnread && (
              <span
                className="flex-shrink-0 text-[10px] font-bold rounded-full h-[18px] min-w-[18px] px-1 flex items-center justify-center"
                style={{ background: '#e8472a', color: '#ffffff' }}
              >
                {conversation.unreadCount}
              </span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
