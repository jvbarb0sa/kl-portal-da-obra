import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ConversationList } from './ConversationList';
import { ChatArea } from './ChatArea';
import { ChatInfoPanel } from './ChatInfoPanel';
import { ChatEmptyState } from './ChatEmptyState';
import { useChatData, useChatMessages, useSendMessage } from '@/hooks/useChatData';
import { useAuth } from '@/components/AuthProvider';
import { ArrowLeft, Users, HardHat } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { UserAvatar } from '@/components/UserAvatar';

interface ChatLayoutProps {
  basePath: string;
}

export function ChatLayout({ basePath }: ChatLayoutProps) {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const currentUserId = user?.id || '';

  const { conversations, loading: convsLoading, totalUnread } = useChatData();
  const { messages, loading: msgsLoading } = useChatMessages(conversationId);
  const { sendTextMessage, sendFileMessage } = useSendMessage();

  const [infoPanelOpen, setInfoPanelOpen] = useState(false);
  const [mobileView, setMobileView] = useState<'list' | 'chat' | 'info'>('list');

  const activeConversation = conversations.find((c) => c.id === conversationId) || null;

  const handleSelect = useCallback((id: string) => {
    navigate(`${basePath}/chat/${id}`);
    if (isMobile) setMobileView('chat');
  }, [navigate, basePath, isMobile]);

  const handleSendMessage = useCallback((content: string) => {
    if (!conversationId) return;
    sendTextMessage(conversationId, content);
  }, [conversationId, sendTextMessage]);

  const handleSendFile = useCallback((file: File, caption?: string) => {
    if (!conversationId) return;
    sendFileMessage(conversationId, file, caption);
  }, [conversationId, sendFileMessage]);

  const handleBackToList = () => setMobileView('list');

  // MOBILE
  if (isMobile) {
    if (mobileView === 'chat' && activeConversation) {
      const isGroup = activeConversation.type !== 'direct';
      const otherMember = !isGroup ? activeConversation.members.find((m) => m.userId !== currentUserId) : null;
      return (
        <div className="flex flex-col h-[calc(100dvh-8rem)]">
          {/* Mobile chat header */}
          <div
            className="flex items-center gap-3 px-3 py-2 shrink-0"
            style={{ background: '#ffffff', borderBottom: '1px solid #e2e8f0' }}
          >
            <button onClick={handleBackToList} className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ color: '#1a2b5e' }}>
              <ArrowLeft className="h-5 w-5" />
            </button>
            {isGroup ? (
              <div className="h-8 w-8 rounded-full flex items-center justify-center" style={{ background: 'hsl(220 45% 96%)' }}>
                <HardHat className="h-4 w-4" style={{ color: '#1a2b5e' }} />
              </div>
            ) : (
              <UserAvatar avatarUrl={otherMember?.avatarUrl} name={otherMember?.profileName} className="h-8 w-8 rounded-full" initialsClassName="text-[10px]" />
            )}
            <div className="min-w-0 flex-1">
              <h3 className="text-[14px] font-bold truncate" style={{ color: '#0a0f1e' }}>{activeConversation.name}</h3>
            </div>
            <button
              onClick={() => setMobileView('info')}
              className="h-8 w-8 rounded-lg flex items-center justify-center"
              style={{ color: '#4a5568' }}
            >
              <Users className="h-4 w-4" />
            </button>
          </div>
          <ChatArea
            conversation={activeConversation}
            messages={messages}
            onToggleInfo={() => setMobileView('info')}
            onSendMessage={handleSendMessage}
            onSendFile={handleSendFile}
            currentUserId={currentUserId}
            loading={msgsLoading}
          />
        </div>
      );
    }

    if (mobileView === 'info' && activeConversation) {
      return (
        <div className="flex flex-col h-[calc(100dvh-8rem)]">
          <div
            className="flex items-center gap-2 px-3 py-2 shrink-0"
            style={{ background: '#ffffff', borderBottom: '1px solid #e2e8f0' }}
          >
            <button onClick={() => setMobileView('chat')} className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ color: '#1a2b5e' }}>
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h3 className="text-[14px] font-bold" style={{ color: '#0a0f1e' }}>Detalhes</h3>
          </div>
          <ChatInfoPanel conversation={activeConversation} onClose={() => setMobileView('chat')} currentUserId={currentUserId} />
        </div>
      );
    }

    return (
      <div className="h-[calc(100dvh-8rem)]">
        <ConversationList
          conversations={conversations}
          activeId={conversationId || null}
          onSelect={handleSelect}
          onNewConversation={() => {}}
          currentUserId={currentUserId}
          loading={convsLoading}
        />
      </div>
    );
  }

  // DESKTOP — 3 columns
  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden">
      <ConversationList
        conversations={conversations}
        activeId={conversationId || null}
        onSelect={handleSelect}
        onNewConversation={() => {}}
        currentUserId={currentUserId}
        loading={convsLoading}
      />

      {activeConversation ? (
        <ChatArea
          conversation={activeConversation}
          messages={messages}
          onToggleInfo={() => setInfoPanelOpen(!infoPanelOpen)}
          onSendMessage={handleSendMessage}
          onSendFile={handleSendFile}
          currentUserId={currentUserId}
          loading={msgsLoading}
        />
      ) : (
        <div className="flex-1">
          <ChatEmptyState type="no-selection" />
        </div>
      )}

      {infoPanelOpen && activeConversation && (
        <ChatInfoPanel conversation={activeConversation} onClose={() => setInfoPanelOpen(false)} currentUserId={currentUserId} />
      )}
    </div>
  );
}
