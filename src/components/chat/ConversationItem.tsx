import { Hash, HardHat, Paperclip } from 'lucide-react';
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
      <div className="h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: 'linear-gradient(135deg, #e8472a, #d03d22)' }}>
        <Hash className="h-5 w-5 text-white" />
      </div>
    );
  }
  if (conversation.type === 'group') {
    return (
      <div className="h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: '#122044' }}>
        <HardHat className="h-5 w-5 text-white" />
      </div>
    );
  }
  const other = conversation.members.find((m) => m.userId !== currentUserId);
  const isOnline = other ? onlineUsers?.has(other.userId) : false;
  return (
    <div className="relative">
      <UserAvatar avatarUrl={other?.avatarUrl} name={other?.profileName} className="h-10 w-10 rounded-full" initialsClassName="text-xs" />
      <div
        className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 transition-colors duration-300"
        style={{ background: isOnline ? '#22c55e' : '#6b7280', borderColor: '#0c1528' }}
      />
    </div>
  );
}

export function ConversationItem({ conversation, isActive, onClick, currentUserId, onlineUsers }: ConversationItemProps) {
  const lastTime = conversation.lastMessage
    ? formatMessageTime(conversation.lastMessage.timestamp)
    : '';

  const isChannel = conversation.type === 'channel';
  const lastMsg = conversation.lastMessage;
  const isMine = lastMsg?.senderName === 'Você';

  // Preview text
  let preview = '';
  if (lastMsg) {
    const prefix = conversation.type !== 'direct' ? `${lastMsg.senderName}: ` : '';
    if (lastMsg.type === 'image') {
      preview = `${prefix}📷 Imagem`;
    } else if (lastMsg.type === 'pdf') {
      preview = `${prefix}📄 PDF`;
    } else if (lastMsg.type === 'file') {
      preview = `${prefix}📎 Arquivo`;
    } else if (lastMsg.type === 'audio') {
      preview = `${prefix}🎤 Áudio`;
    } else {
      preview = `${prefix}${lastMsg.content}`;
    }
  }

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 text-left transition-all duration-100 rounded-lg"
      style={{
        padding: '10px 14px',
        height: '62px',
        background: isActive
          ? 'rgba(255,255,255,0.09)'
          : isChannel
          ? 'rgba(232,71,42,0.06)'
          : 'transparent',
        borderLeft: isActive
          ? '3px solid #e8472a'
          : isChannel
          ? '2px solid #e8472a'
          : '3px solid transparent',
      }}
      onMouseEnter={(e) => {
        if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
      }}
      onMouseLeave={(e) => {
        if (!isActive) e.currentTarget.style.background = isChannel ? 'rgba(232,71,42,0.06)' : 'transparent';
      }}
    >
      <ConversationIcon conversation={conversation} currentUserId={currentUserId} onlineUsers={onlineUsers} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-semibold truncate" style={{ color: 'rgba(255,255,255,0.9)' }}>
            {conversation.name}
          </span>
          <span className="text-[10px] flex-shrink-0 ml-2" style={{ color: 'rgba(255,255,255,0.45)' }}>
            {lastTime}
          </span>
        </div>
        {lastMsg && (
          <div className="flex items-center justify-between mt-0.5">
            <p className="text-[12px] truncate" style={{ color: 'rgba(255,255,255,0.55)' }}>
              {preview}
            </p>
            {conversation.unreadCount > 0 && (
              <span
                className="ml-2 flex-shrink-0 text-[10px] font-bold rounded-full h-5 min-w-[20px] px-1.5 flex items-center justify-center animate-scale-in"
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
