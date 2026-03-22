import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ConversationList } from './ConversationList';
import { ChatArea } from './ChatArea';
import { ChatInfoPanel } from './ChatInfoPanel';
import { ChatEmptyState } from './ChatEmptyState';
import { useChatData, useChatMessages, useSendMessage } from '@/hooks/useChatData';
import { useAuth } from '@/components/AuthProvider';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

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
      return (
        <div className="flex flex-col h-[calc(100vh-8rem)]">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-card">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleBackToList}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h3 className="text-sm font-semibold truncate">{activeConversation.name}</h3>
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
        <div className="flex flex-col h-[calc(100vh-8rem)]">
          <ChatInfoPanel conversation={activeConversation} onClose={() => setMobileView('chat')} currentUserId={currentUserId} />
        </div>
      );
    }

    return (
      <div className="h-[calc(100vh-8rem)]">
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
