import { useState, useCallback, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useChatData, useChatMessages, useSendMessage, ChatConversation, ChatMessage } from '@/hooks/useChatData';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/AuthProvider';
import { useIsMobile } from '@/hooks/use-mobile';
import { usePresence } from '@/hooks/usePresence';
import { ConversationList } from '@/components/chat/ConversationList';
import { ChatArea } from '@/components/chat/ChatArea';
import { ChatInfoPanel } from '@/components/chat/ChatInfoPanel';
import { ChatEmptyState } from '@/components/chat/ChatEmptyState';
import { toast } from '@/hooks/use-toast';
import { UserAvatar } from '@/components/UserAvatar';
import { NewConversationDialog } from '@/components/chat/NewConversationDialog';
import { ArrowLeft, HardHat, Hash, Users } from 'lucide-react';

export default function InternalChat() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const isMobile = useIsMobile();
  const currentUserId = user?.id || '';
  const onlineUsers = usePresence(user?.id);

  const { conversations, loading: convsLoading, refetch: refetchConvs } = useChatData();
  const { sendTextMessage, sendFileMessage } = useSendMessage();

  const [activeId, setActiveId] = useState<string | null>(conversationId || null);
  const [infoPanelOpen, setInfoPanelOpen] = useState(false);
  const [mobileView, setMobileView] = useState<'list' | 'chat' | 'info'>('list');
  const [newConvOpen, setNewConvOpen] = useState(false);

  // Sync URL param
  useEffect(() => {
    if (conversationId && conversationId !== activeId) {
      setActiveId(conversationId);
      if (isMobile) setMobileView('chat');
    }
  }, [conversationId]);

  // Auto-select first conversation on desktop
  useEffect(() => {
    if (!isMobile && !activeId && conversations.length > 0) {
      setActiveId(conversations[0].id);
    }
  }, [conversations, activeId, isMobile]);

  const activeConversation = conversations.find((c) => c.id === activeId) || null;
  const { messages, loading: msgsLoading, addOptimisticMessage, removeOptimisticMessage } = useChatMessages(activeId || undefined);

  const handleSelect = useCallback((id: string) => {
    setActiveId(id);
    navigate(`/internal/chat/${id}`, { replace: true });
    if (isMobile) setMobileView('chat');
  }, [isMobile, navigate]);

  const handleSendMessage = useCallback(async (content: string, replyToId?: string) => {
    if (!activeId || !currentUserId) return;
    const tempId = `temp-${Date.now()}`;
    const optimistic: ChatMessage = {
      id: tempId,
      conversationId: activeId,
      senderId: currentUserId,
      senderName: profile?.full_name || 'Eu',
      senderAvatar: profile?.avatar_url || null,
      type: 'text',
      content,
      fileUrl: null,
      fileName: null,
      fileSize: null,
      createdAt: new Date().toISOString(),
      readBy: [currentUserId],
      replyToId: replyToId || null,
      isPinned: false,
      updatedAt: null,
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
      id: tempId,
      conversationId: activeId,
      senderId: currentUserId,
      senderName: profile?.full_name || 'Eu',
      senderAvatar: profile?.avatar_url || null,
      type: msgType,
      content: caption || '',
      fileUrl: isImage ? URL.createObjectURL(file) : null,
      fileName: file.name,
      fileSize: `${Math.round(file.size / 1024)} KB`,
      createdAt: new Date().toISOString(),
      readBy: [currentUserId],
      replyToId: null,
      isPinned: false,
      updatedAt: null,
    };
    addOptimisticMessage(optimistic);
    const { error } = await sendFileMessage(activeId, file, caption);
    if (error) {
      removeOptimisticMessage(tempId);
      toast({ title: 'Erro ao enviar arquivo', description: error.message, variant: 'destructive' });
    }
  }, [activeId, currentUserId, profile, sendFileMessage, addOptimisticMessage, removeOptimisticMessage]);

  const handleSendAudio = useCallback(async (blob: Blob) => {
    if (!activeId || !user?.id) return;
    const tempId = `temp-${Date.now()}`;
    const optimistic: ChatMessage = {
      id: tempId,
      conversationId: activeId,
      senderId: currentUserId,
      senderName: profile?.full_name || 'Eu',
      senderAvatar: profile?.avatar_url || null,
      type: 'audio',
      content: '',
      fileUrl: null,
      fileName: 'audio.webm',
      fileSize: `${Math.round(blob.size / 1024)} KB`,
      createdAt: new Date().toISOString(),
      readBy: [currentUserId],
      replyToId: null,
      isPinned: false,
      updatedAt: null,
    };
    addOptimisticMessage(optimistic);
    try {
      const fileName = `audio-${Date.now()}.webm`;
      const filePath = `${activeId}/${fileName}`;
      const { error: uploadErr } = await supabase.storage.from('chat-files').upload(filePath, blob, { contentType: 'audio/webm' });
      if (uploadErr) {
        removeOptimisticMessage(tempId);
        toast({ title: 'Erro ao enviar áudio', description: uploadErr.message, variant: 'destructive' });
        return;
      }
      const { data: urlData } = await supabase.storage.from('chat-files').createSignedUrl(filePath, 60 * 60 * 24 * 365);
      const fileUrl = urlData?.signedUrl || '';
      const sizeKb = blob.size / 1024;
      const fileSize = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${Math.round(sizeKb)} KB`;
      const { data: insertData, error: insertErr } = await supabase.from('messages').insert({
        conversation_id: activeId,
        sender_id: user.id,
        type: 'audio',
        content: '',
        file_url: fileUrl,
        file_name: fileName,
        file_size: fileSize,
      }).select('id').single();
      if (insertErr) {
        removeOptimisticMessage(tempId);
        toast({ title: 'Erro ao salvar mensagem de áudio', description: insertErr.message, variant: 'destructive' });
        return;
      }
      // Trigger AI transcription in background
      if (insertData?.id && fileUrl) {
        supabase.functions.invoke('transcribe-audio', {
          body: { messageId: insertData.id, fileUrl },
        }).then(({ error: fnErr }) => {
          if (fnErr) console.error('Transcription error:', fnErr);
        });
      }
    } catch (err) {
      removeOptimisticMessage(tempId);
      toast({ title: 'Erro ao enviar áudio', description: 'Tente novamente.', variant: 'destructive' });
    }
  }, [activeId, user?.id, currentUserId, profile, addOptimisticMessage, removeOptimisticMessage]);

  const handleNewConversation = useCallback(() => {
    setNewConvOpen(true);
  }, []);

  const handleConversationCreated = useCallback((convId: string) => {
    setActiveId(convId);
    navigate(`/internal/chat/${convId}`, { replace: true });
    if (isMobile) setMobileView('chat');
    refetchConvs();
  }, [isMobile, navigate, refetchConvs]);

  // ─── MOBILE ───
  if (isMobile) {
    if (mobileView === 'chat' && activeConversation) {
      const isGroup = activeConversation.type !== 'direct';
      const otherMember = !isGroup
        ? activeConversation.members.find((m) => m.userId !== currentUserId)
        : null;
      return (
        <>
           <div className="flex flex-col h-full min-h-0 overflow-hidden">
            <div className="flex items-center gap-3 px-3 py-2 shrink-0 bg-background" style={{ borderBottom: '1px solid hsl(var(--border))' }}>
              <button onClick={() => { setMobileView('list'); navigate('/internal/chat'); }} className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ color: '#1a2b5e' }}>
                <ArrowLeft className="h-5 w-5" />
              </button>
              {activeConversation.type === 'channel' ? (
                <div className="h-8 w-8 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #e8472a, #d03d22)' }}>
                  <Hash className="h-4 w-4 text-white" />
                </div>
              ) : isGroup ? (
                <div className="h-8 w-8 rounded-full flex items-center justify-center" style={{ background: '#122044' }}>
                  <HardHat className="h-4 w-4 text-white" />
                </div>
              ) : (
                <UserAvatar avatarUrl={otherMember?.avatarUrl} name={otherMember?.profileName} className="h-8 w-8 rounded-full" initialsClassName="text-[10px]" />
              )}
              <div className="min-w-0 flex-1">
                <h3 className="text-[14px] font-bold truncate" style={{ color: '#0a0f1e' }}>
                  {activeConversation.name}
                </h3>
              </div>
              <button onClick={() => setMobileView('info')} className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ color: '#4a5568' }}>
                <Users className="h-4 w-4" />
              </button>
            </div>
            <ChatArea
              conversation={activeConversation}
              messages={messages}
              onToggleInfo={() => setMobileView('info')}
              onSendMessage={handleSendMessage}
              onSendFile={handleSendFile}
              onSendAudio={handleSendAudio}
              currentUserId={currentUserId}
              currentUserName={profile?.full_name}
              loading={msgsLoading}
            />
          </div>
          <NewConversationDialog open={newConvOpen} onClose={() => setNewConvOpen(false)} onCreated={handleConversationCreated} currentUserId={currentUserId} />
        </>
      );
    }

    if (mobileView === 'info' && activeConversation) {
      return (
        <>
          <div className="flex flex-col h-full min-h-0 overflow-hidden">
            <div className="flex items-center gap-2 px-3 py-2 shrink-0 bg-background" style={{ borderBottom: '1px solid hsl(var(--border))' }}>
              <button onClick={() => setMobileView('chat')} className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ color: '#1a2b5e' }}>
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h3 className="text-[14px] font-bold" style={{ color: '#0a0f1e' }}>Detalhes</h3>
            </div>
            <ChatInfoPanel conversation={activeConversation} onClose={() => setMobileView('chat')} currentUserId={currentUserId} />
          </div>
          <NewConversationDialog open={newConvOpen} onClose={() => setNewConvOpen(false)} onCreated={handleConversationCreated} currentUserId={currentUserId} />
        </>
      );
    }

    return (
      <>
        <div className="h-full min-h-0 overflow-hidden">
          <ConversationList
            conversations={conversations}
            activeId={activeId}
            onSelect={handleSelect}
            onNewConversation={handleNewConversation}
            currentUserId={currentUserId}
            loading={convsLoading}
            onlineUsers={onlineUsers}
          />
        </div>
        <NewConversationDialog open={newConvOpen} onClose={() => setNewConvOpen(false)} onCreated={handleConversationCreated} currentUserId={currentUserId} />
      </>
    );
  }

  return (
    <>
      <div className="flex h-full w-full overflow-hidden">
        <div className="w-[300px] flex-shrink-0 h-full">
          <ConversationList
            conversations={conversations}
            activeId={activeId}
            onSelect={handleSelect}
            onNewConversation={handleNewConversation}
            currentUserId={currentUserId}
            loading={convsLoading}
            onlineUsers={onlineUsers}
          />
        </div>

        {activeConversation ? (
          <ChatArea
            conversation={activeConversation}
            messages={messages}
            onToggleInfo={() => setInfoPanelOpen(!infoPanelOpen)}
            onSendMessage={handleSendMessage}
            onSendFile={handleSendFile}
            onSendAudio={handleSendAudio}
            currentUserId={currentUserId}
            currentUserName={profile?.full_name}
            loading={msgsLoading}
          />
        ) : (
          <div className="flex-1 min-w-0">
            <ChatEmptyState type="no-selection" onNewConversation={handleNewConversation} />
          </div>
        )}

        {infoPanelOpen && activeConversation && (
          <div className="w-[280px] flex-shrink-0 h-full">
            <ChatInfoPanel conversation={activeConversation} onClose={() => setInfoPanelOpen(false)} currentUserId={currentUserId} />
          </div>
        )}
      </div>
      <NewConversationDialog open={newConvOpen} onClose={() => setNewConvOpen(false)} onCreated={handleConversationCreated} currentUserId={currentUserId} />
    </>
  );
}
