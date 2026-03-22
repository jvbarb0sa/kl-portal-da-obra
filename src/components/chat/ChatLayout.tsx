import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ConversationList } from './ConversationList';
import { ChatArea } from './ChatArea';
import { ChatInfoPanel } from './ChatInfoPanel';
import { ChatEmptyState } from './ChatEmptyState';
import { mockConversations, mockMessages, getConversationMessages, ChatMessage, CURRENT_USER_ID } from './chatMockData';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

interface ChatLayoutProps {
  basePath: string; // '/internal' or '/client'
}

export function ChatLayout({ basePath }: ChatLayoutProps) {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const [infoPanelOpen, setInfoPanelOpen] = useState(false);
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>(mockMessages);
  const [mobileView, setMobileView] = useState<'list' | 'chat' | 'info'>('list');

  const activeConversation = mockConversations.find((c) => c.id === conversationId) || null;
  const messages = activeConversation ? localMessages.filter((m) => m.conversationId === activeConversation.id) : [];

  const handleSelect = useCallback((id: string) => {
    navigate(`${basePath}/chat/${id}`);
    if (isMobile) setMobileView('chat');
  }, [navigate, basePath, isMobile]);

  const handleSendMessage = useCallback((content: string) => {
    if (!activeConversation) return;
    const newMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      conversationId: activeConversation.id,
      senderId: CURRENT_USER_ID,
      type: 'text',
      content,
      createdAt: new Date().toISOString(),
      readBy: [CURRENT_USER_ID],
    };
    setLocalMessages((prev) => [...prev, newMsg]);
  }, [activeConversation]);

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
          />
        </div>
      );
    }

    if (mobileView === 'info' && activeConversation) {
      return (
        <div className="flex flex-col h-[calc(100vh-8rem)]">
          <ChatInfoPanel conversation={activeConversation} onClose={() => setMobileView('chat')} />
        </div>
      );
    }

    return (
      <div className="h-[calc(100vh-8rem)]">
        <ConversationList
          conversations={mockConversations}
          activeId={conversationId || null}
          onSelect={handleSelect}
          onNewConversation={() => {}}
        />
      </div>
    );
  }

  // DESKTOP — 3 columns
  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden">
      <ConversationList
        conversations={mockConversations}
        activeId={conversationId || null}
        onSelect={handleSelect}
        onNewConversation={() => {}}
      />

      {activeConversation ? (
        <ChatArea
          conversation={activeConversation}
          messages={messages}
          onToggleInfo={() => setInfoPanelOpen(!infoPanelOpen)}
          onSendMessage={handleSendMessage}
        />
      ) : (
        <div className="flex-1">
          <ChatEmptyState type="no-selection" />
        </div>
      )}

      {infoPanelOpen && activeConversation && (
        <ChatInfoPanel conversation={activeConversation} onClose={() => setInfoPanelOpen(false)} />
      )}
    </div>
  );
}
