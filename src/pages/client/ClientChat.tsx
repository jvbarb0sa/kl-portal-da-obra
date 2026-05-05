import { useState, useCallback, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useChatData, useChatMessages, useSendMessage, ChatMessage } from '@/hooks/useChatData';
import { useAuth } from '@/components/AuthProvider';
import { useIsMobile } from '@/hooks/use-mobile';
import { usePresence } from '@/hooks/usePresence';
import { ConversationList } from '@/components/chat/ConversationList';
import { ChatArea } from '@/components/chat/ChatArea';
import { ChatInfoPanel } from '@/components/chat/ChatInfoPanel';
import { ChatEmptyState } from '@/components/chat/ChatEmptyState';
import { toast } from '@/hooks/use-toast';
import { UserAvatar } from '@/components/UserAvatar';
import { ArrowLeft, HardHat, Hash, Users } from 'lucide-react';

export default function ClientChat() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const isMobile = useIsMobile();
  const currentUserId = user?.id || '';
  const onlineUsers = usePresence(user?.id);

  const { conversations, loading: convsLoading } = useChatData();
  const { sendTextMessage, sendFileMessage } = useSendMessage();

  const [activeId, setActiveId] = useState<string | null>(conversationId || null);
  const [mobileView, setMobileView] = useState<'list' | 'chat' | 'info'>('list');

  useEffect(() => {
    if (conversationId && conversationId !== activeId) {
      setActiveId(conversationId);
      if (isMobile) setMobileView('chat');
    }
  }, [conversationId]);

  useEffect(() => {
    if (!isMobile && !activeId && conversations.length > 0) {
      setActiveId(conversations[0].id);
    }
  }, [conversations, activeId, isMobile]);

  const activeConversation = conversations.find((c) => c.id === activeId) || null;
  const { messages, loading: msgsLoading, addOptimisticMessage, removeOptimisticMessage } = useChatMessages(activeId || undefined);

  const handleSelect = useCallback((id: string) => {
    setActiveId(id);
    navigate(`/client/chat/${id}`, { replace: true });
    if (isMobile) setMobileView('chat');
  }, [isMobile, navigate]);

  const handleSendMessage = useCallback(async (content: string, replyToId?: string) => {
    if (!activeId || !currentUserId) return;
    const tempId = `temp-${Date.now()}`;
    const optimistic: ChatMessage = {
      id: tempId, conversationId: activeId, senderId: currentUserId,
      senderName: profile?.full_name || 'Eu', senderAvatar: profile?.avatar_url || null,
      type: 'text', content, fileUrl: null, fileName: null, fileSize: null,
      createdAt: new Date().toISOString(), readBy: [currentUserId],
      replyToId: replyToId || null, isPinned: false, updatedAt: null,
    };
    addOptimisticMessage(optimistic);
    const { error } = await sendTextMessage(activeId, content, replyToId);
    if (error) {
      removeOptimisticMessage(tempId);
      toast({ title: 'Erro ao enviar mensagem', description: error.message, variant: 'destructive' });
    }
  }, [activeId, currentUserId, profile, sendTextMessage, addOptimisticMessage, removeOptimisticMessage]);

  const handleSendFile = useCallback(async (file: File, caption?: string) => {
    if (!activeId || !currentUserId) return;
    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf';
    const msgType = isImage ? 'image' : isPdf ? 'pdf' : 'file';
    const tempId = `temp-${Date.now()}`;
    const optimistic: ChatMessage = {
      id: tempId, conversationId: activeId, senderId: currentUserId,
      senderName: profile?.full_name || 'Eu', senderAvatar: profile?.avatar_url || null,
      type: msgType, content: caption || '',
      fileUrl: isImage ? URL.createObjectURL(file) : null,
      fileName: file.name, fileSize: `${Math.round(file.size / 1024)} KB`,
      createdAt: new Date().toISOString(), readBy: [currentUserId],
      replyToId: null, isPinned: false, updatedAt: null,
    };
    addOptimisticMessage(optimistic);
    const { error } = await sendFileMessage(activeId, file, caption);
    if (error) {
      removeOptimisticMessage(tempId);
      toast({ title: 'Erro ao enviar arquivo', description: error.message, variant: 'destructive' });
    }
  }, [activeId, currentUserId, profile, sendFileMessage, addOptimisticMessage, removeOptimisticMessage]);

  if (isMobile) {
    if (mobileView === 'chat' && activeConversation) {
      const isGroup = activeConversation.type !== 'direct';
      const otherMember = !isGroup ? activeConversation.members.find((m) => m.userId !== currentUserId) : null;
      return (
        <div className="flex flex-col h-full min-h-0 overflow-hidden">
          <div className="flex items-center gap-3 px-3 py-2 shrink-0 bg-background" style={{ borderBottom: '1px solid hsl(var(--border))' }}>
            <button onClick={() => { setMobileView('list'); navigate('/client/chat'); }} className="h-8 w-8 rounded-[6px] flex items-center justify-center text-foreground">
              <ArrowLeft className="h-5 w-5" />
            </button>
            {activeConversation.type === 'channel' ? (
              <div className="h-8 w-8 rounded-[6px] flex items-center justify-center bg-foreground">
                <Hash className="h-4 w-4 text-background" />
              </div>
            ) : isGroup ? (
              <div className="h-8 w-8 rounded-[6px] flex items-center justify-center bg-muted">
                <HardHat className="h-4 w-4 text-foreground" />
              </div>
            ) : (
              <UserAvatar avatarUrl={otherMember?.avatarUrl} name={otherMember?.profileName} className="h-8 w-8 rounded-full" initialsClassName="text-[10px]" />
            )}
            <div className="min-w-0 flex-1">
              <h3 className="text-[14px] font-semibold truncate text-foreground">{activeConversation.name}</h3>
            </div>
            <button onClick={() => setMobileView('info')} className="h-8 w-8 rounded-[6px] flex items-center justify-center text-muted-foreground">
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
            currentUserName={profile?.full_name}
            loading={msgsLoading}
          />
        </div>
      );
    }
    if (mobileView === 'info' && activeConversation) {
      return (
        <div className="flex flex-col h-full min-h-0 overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2 shrink-0 bg-background" style={{ borderBottom: '1px solid hsl(var(--border))' }}>
            <button onClick={() => setMobileView('chat')} className="h-8 w-8 rounded-[6px] flex items-center justify-center text-foreground">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h3 className="text-[14px] font-semibold text-foreground">Detalhes</h3>
          </div>
          <ChatInfoPanel conversation={activeConversation} onClose={() => setMobileView('chat')} currentUserId={currentUserId} />
        </div>
      );
    }
    return (
      <div className="h-full min-h-0 overflow-hidden">
        <ConversationList
          conversations={conversations}
          activeId={activeId}
          onSelect={handleSelect}
          currentUserId={currentUserId}
          loading={convsLoading}
          onlineUsers={onlineUsers}
          onNewConversation={() => {}}
        />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full overflow-hidden">
      <div className="w-[300px] flex-shrink-0 h-full">
        <ConversationList
          conversations={conversations}
          activeId={activeId}
          onSelect={handleSelect}
          currentUserId={currentUserId}
          loading={convsLoading}
          onlineUsers={onlineUsers}
          onNewConversation={() => {}}
        />
      </div>
      {activeConversation ? (
        <ChatArea
          conversation={activeConversation}
          messages={messages}
          onToggleInfo={() => {}}
          onSendMessage={handleSendMessage}
          onSendFile={handleSendFile}
          currentUserId={currentUserId}
          currentUserName={profile?.full_name}
          loading={msgsLoading}
        />
      ) : (
        <ChatEmptyState type="no-selection" />
      )}
    </div>
  );
}