import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/AuthProvider';
import { useQueryClient } from '@tanstack/react-query';

/* ────────── Types ────────── */

export interface ChatConversation {
  id: string;
  type: 'channel' | 'group' | 'direct';
  name: string | null;
  icon: string | null;
  isPinned: boolean;
  created_at: string;
  description?: string;
  members: ChatMember[];
  lastMessage?: {
    content: string;
    senderName: string;
    timestamp: string;
    type: string;
  };
  unreadCount: number;
}

export interface ChatMember {
  userId: string;
  role: 'admin' | 'member';
  profileName: string;
  profileTitle: string;
  avatarUrl: string | null;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string | null;
  senderName: string;
  senderAvatar: string | null;
  type: 'text' | 'image' | 'pdf' | 'file' | 'system' | 'audio';
  content: string;
      fileUrl: string | null;
      fileName: string | null;
      fileSize: string | null;
      createdAt: string;
      readBy: string[];
      replyToId: string | null;
      isPinned: boolean;
}

/* ────────── Helpers ────────── */

export function formatMessageTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function formatMessageDate(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return 'Hoje';
  if (date.toDateString() === yesterday.toDateString()) return 'Ontem';
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

/* ────────── Main Hook ────────── */

export function useChatData() {
  const { user } = useAuth();
  const userId = user?.id;

  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalUnread, setTotalUnread] = useState(0);

  // Profile cache to avoid repeated lookups
  const profileCache = useRef<Record<string, { name: string; title: string; avatar: string | null }>>({});

  const fetchProfile = useCallback(async (uid: string) => {
    if (profileCache.current[uid]) return profileCache.current[uid];
    const { data } = await supabase
      .from('profiles')
      .select('full_name, title, avatar_url')
      .eq('id', uid)
      .maybeSingle();
    const profile = {
      name: data?.full_name || 'Usuário',
      title: data?.title || '',
      avatar: data?.avatar_url || null,
    };
    profileCache.current[uid] = profile;
    return profile;
  }, []);

  const fetchConversations = useCallback(async () => {
    if (!userId) return;

    // Get all conversation_members for this user
    const { data: memberRows } = await supabase
      .from('conversation_members')
      .select('conversation_id, role, last_read_at')
      .eq('user_id', userId);

    if (!memberRows || memberRows.length === 0) {
      setConversations([]);
      setTotalUnread(0);
      setLoading(false);
      return;
    }

    const convIds = memberRows.map((r) => r.conversation_id);

    // Fetch conversations
    const { data: convRows } = await supabase
      .from('conversations')
      .select('*')
      .in('id', convIds)
      .order('created_at', { ascending: false });

    if (!convRows) {
      setConversations([]);
      setLoading(false);
      return;
    }

    // Fetch all members for these conversations
    const { data: allMembers } = await supabase
      .from('conversation_members')
      .select('conversation_id, user_id, role')
      .in('conversation_id', convIds);

    // Fetch last message for each conversation
    const convList: ChatConversation[] = [];
    let unreadTotal = 0;

    for (const conv of convRows) {
      const myMembership = memberRows.find((r) => r.conversation_id === conv.id);
      const members = (allMembers || []).filter((m) => m.conversation_id === conv.id);

      // Fetch profiles for members
      const memberProfiles: ChatMember[] = [];
      for (const m of members) {
        const p = await fetchProfile(m.user_id);
        memberProfiles.push({
          userId: m.user_id,
          role: m.role as 'admin' | 'member',
          profileName: p.name,
          profileTitle: p.title,
          avatarUrl: p.avatar,
        });
      }

      // Last message
      const { data: lastMsgArr } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conv.id)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(1);

      const lastMsg = lastMsgArr?.[0];
      let lastMessage: ChatConversation['lastMessage'];
      if (lastMsg) {
        const senderProfile = lastMsg.sender_id ? await fetchProfile(lastMsg.sender_id) : null;
        lastMessage = {
          content: lastMsg.content || (lastMsg.file_name ?? ''),
          senderName: senderProfile?.name || 'Sistema',
          timestamp: lastMsg.created_at,
          type: lastMsg.type,
        };
      }

      // Unread count
      let unreadCount = 0;
      if (myMembership?.last_read_at && lastMsg) {
        const { count } = await supabase
          .from('messages')
          .select('id', { count: 'exact', head: true })
          .eq('conversation_id', conv.id)
          .is('deleted_at', null)
          .gt('created_at', myMembership.last_read_at)
          .neq('sender_id', userId);
        unreadCount = count || 0;
      }

      unreadTotal += unreadCount;

      // Build display name for direct conversations
      let displayName = conv.name;
      if (conv.type === 'direct' && !conv.name) {
        const otherMember = memberProfiles.find((m) => m.userId !== userId);
        displayName = otherMember?.profileName || 'Conversa';
      }

      convList.push({
        id: conv.id,
        type: conv.type as 'channel' | 'group' | 'direct',
        name: displayName,
        icon: conv.icon,
        isPinned: conv.is_pinned,
        created_at: conv.created_at,
        members: memberProfiles,
        lastMessage,
        unreadCount,
      });
    }

    // Sort: pinned first, then by last message timestamp
    convList.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      const aTime = a.lastMessage?.timestamp || a.created_at;
      const bTime = b.lastMessage?.timestamp || b.created_at;
      return new Date(bTime).getTime() - new Date(aTime).getTime();
    });

    setConversations(convList);
    setTotalUnread(unreadTotal);
    setLoading(false);
  }, [userId, fetchProfile]);

  // Initial fetch
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Realtime subscription for new messages → refresh conversation list
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel('chat-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        () => {
          fetchConversations();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'conversation_members' },
        () => {
          fetchConversations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, fetchConversations]);

  return { conversations, loading, totalUnread, refetch: fetchConversations };
}

/* ────────── Messages Hook ────────── */

export function useChatMessages(conversationId: string | undefined) {
  const { user } = useAuth();
  const userId = user?.id;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const profileCache = useRef<Record<string, { name: string; avatar: string | null }>>({});

  const fetchMessages = useCallback(async () => {
    if (!conversationId) {
      setMessages([]);
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .is('deleted_at', null)
      .order('created_at', { ascending: true });

    if (!data) {
      setMessages([]);
      setLoading(false);
      return;
    }

    // Fetch profiles for senders
    const senderIds = [...new Set(data.map((m) => m.sender_id).filter(Boolean))];
    for (const sid of senderIds) {
      if (sid && !profileCache.current[sid]) {
        const { data: p } = await supabase
          .from('profiles')
          .select('full_name, avatar_url')
          .eq('id', sid)
          .maybeSingle();
        profileCache.current[sid] = {
          name: p?.full_name || 'Usuário',
          avatar: p?.avatar_url || null,
        };
      }
    }

    // Fetch read receipts
    const msgIds = data.map((m) => m.id);
    const { data: reads } = msgIds.length > 0
      ? await supabase.from('message_reads').select('message_id, user_id').in('message_id', msgIds)
      : { data: [] };

    const readMap: Record<string, string[]> = {};
    for (const r of reads || []) {
      if (!readMap[r.message_id]) readMap[r.message_id] = [];
      readMap[r.message_id].push(r.user_id);
    }

    const mapped: ChatMessage[] = data.map((m) => {
      const profile = m.sender_id ? profileCache.current[m.sender_id] : null;
      return {
        id: m.id,
        conversationId: m.conversation_id,
        senderId: m.sender_id,
        senderName: profile?.name || 'Sistema',
        senderAvatar: profile?.avatar || null,
        type: m.type as ChatMessage['type'],
        content: m.content,
        fileUrl: m.file_url,
        fileName: m.file_name,
        fileSize: m.file_size,
        createdAt: m.created_at,
        readBy: readMap[m.id] || (m.sender_id ? [m.sender_id] : []),
        replyToId: (m as any).reply_to_id || null,
        isPinned: (m as any).is_pinned || false,
      };
    });

    setMessages(mapped);
    setLoading(false);

    // Mark as read
    if (userId && conversationId) {
      await supabase
        .from('conversation_members')
        .update({ last_read_at: new Date().toISOString() })
        .eq('conversation_id', conversationId)
        .eq('user_id', userId);
    }
  }, [conversationId, userId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // Realtime for new messages in this conversation
  useEffect(() => {
    if (!conversationId) return;

    const channel = supabase
      .channel(`messages-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        () => {
          fetchMessages();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId, fetchMessages]);

  return { messages, loading, refetch: fetchMessages };
}

/* ────────── Send Message ────────── */

export function useSendMessage() {
  const { user } = useAuth();

  const sendTextMessage = useCallback(async (conversationId: string, content: string, replyToId?: string) => {
    if (!user?.id || !content.trim()) return;

    await supabase.from('messages').insert({
      conversation_id: conversationId,
      sender_id: user.id,
      type: 'text' as any,
      content: content.trim(),
      ...(replyToId ? { reply_to_id: replyToId } : {}),
    } as any);
  }, [user?.id]);

  const sendFileMessage = useCallback(async (
    conversationId: string,
    file: File,
    caption?: string,
  ) => {
    if (!user?.id) return;

    // Determine type
    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf';
    const msgType = isImage ? 'image' : isPdf ? 'pdf' : 'file';

    // Upload to storage
    const filePath = `${conversationId}/${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from('chat-files')
      .upload(filePath, file);

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return;
    }

    // Get signed URL (valid 1 year)
    const { data: urlData } = await supabase.storage
      .from('chat-files')
      .createSignedUrl(filePath, 60 * 60 * 24 * 365);

    const fileUrl = urlData?.signedUrl || '';

    // Format file size
    const sizeKb = file.size / 1024;
    const fileSize = sizeKb > 1024
      ? `${(sizeKb / 1024).toFixed(1)} MB`
      : `${Math.round(sizeKb)} KB`;

    await supabase.from('messages').insert({
      conversation_id: conversationId,
      sender_id: user.id,
      type: msgType as any,
      content: caption || '',
      file_url: fileUrl,
      file_name: file.name,
      file_size: fileSize,
    });
  }, [user?.id]);

  return { sendTextMessage, sendFileMessage };
}

/* ────────── Create Conversation ────────── */

export function useCreateConversation() {
  const { user } = useAuth();

  const createDirect = useCallback(async (otherUserId: string) => {
    if (!user?.id) return null;

    // Check if direct conversation already exists
    const { data: myConvs } = await supabase
      .from('conversation_members')
      .select('conversation_id')
      .eq('user_id', user.id);

    if (myConvs) {
      for (const mc of myConvs) {
        const { data: conv } = await supabase
          .from('conversations')
          .select('id, type')
          .eq('id', mc.conversation_id)
          .eq('type', 'direct')
          .maybeSingle();

        if (conv) {
          const { data: otherMember } = await supabase
            .from('conversation_members')
            .select('user_id')
            .eq('conversation_id', conv.id)
            .eq('user_id', otherUserId)
            .maybeSingle();

          if (otherMember) return conv.id;
        }
      }
    }

    // Create new
    const { data: newConv } = await supabase
      .from('conversations')
      .insert({ type: 'direct' as any, created_by: user.id })
      .select('id')
      .single();

    if (!newConv) return null;

    await supabase.from('conversation_members').insert([
      { conversation_id: newConv.id, user_id: user.id, role: 'admin' as any },
      { conversation_id: newConv.id, user_id: otherUserId, role: 'member' as any },
    ]);

    return newConv.id;
  }, [user?.id]);

  return { createDirect };
}
