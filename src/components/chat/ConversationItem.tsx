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
        className="h-[42px] w-[42px] rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: '#e8472a' }}
      >
        <Hash className="h-[18px] w-[18px] text-white" />
      </div>
    );
  }
  if (conversation.type === 'group') {
    return (
      <div
        className="h-[42px] w-[42px] rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: '#1c1c1e' }}
      >
        <HardHat className="h-[18px] w-[18px] text-white/80" />
      </div>
    );
  }
  const other = conversation.members.find((m) => m.userId !== currentUserId);
  const isOnline = other ? onlineUsers?.has(other.userId) : false;
  return (
    <div className="relative">
      <UserAvatar avatarUrl={other?.avatarUrl} name={other?.profileName} className="h-[42px] w-[42px] rounded-full" initialsClassName="text-xs" />
      <div
        className="absolute bottom-0 right-0 h-[10px] w-[10px] rounded-full"
        style={{ background: isOnline ? '#34c759' : '#d1d1d6', border: '2.5px solid #ffffff' }}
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

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-[10px] text-left transition-colors duration-75"
      style={{
        padding: '10px 14px',
        borderRadius: '12px',
        margin: '0 6px 2px',
        background: isActive ? '#f0f0f2' : 'transparent',
      }}
      onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = '#f5f5f7'; }}
      onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
    >
      <ConversationIcon conversation={conversation} currentUserId={currentUserId} onlineUsers={onlineUsers} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[14px] truncate"
            style={{
              color: '#0d0d0f',
              fontWeight: hasUnread ? 600 : 400,
            }}
          >
            {conversation.name}
          </span>
          <span className="text-[12px] flex-shrink-0 tabular-nums" style={{ color: '#aeaeb2' }}>
            {lastTime}
          </span>
        </div>
        {lastMsg && (
          <div className="flex items-center gap-1.5 mt-0.5">
            <p
              className="text-[13px] truncate flex-1"
              style={{ color: '#6e6e73' }}
            >
              {preview}
            </p>
            {hasUnread && (
              <div
                className="flex-shrink-0 flex items-center justify-center"
                style={{
                  minWidth: '20px',
                  height: '20px',
                  borderRadius: '10px',
                  background: '#0d0d0f',
                  padding: '0 5px',
                }}
              >
                <span className="text-[11px] font-bold text-white">{conversation.unreadCount}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
