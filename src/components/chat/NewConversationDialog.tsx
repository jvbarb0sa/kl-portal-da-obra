import { useState, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserAvatar } from '@/components/UserAvatar';
import { supabase } from '@/integrations/supabase/client';
import { useCreateConversation } from '@/hooks/useChatData';
import { ChatCircle, MagnifyingGlass, SpinnerGap, X } from '@phosphor-icons/react';

interface UserProfile {
  id: string;
  full_name: string;
  title: string;
  avatar_url: string | null;
}

interface NewConversationDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated: (conversationId: string) => void;
  currentUserId: string;
}

export function NewConversationDialog({ open, onClose, onCreated, currentUserId }: NewConversationDialogProps) {
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState<string | null>(null);
  const { createDirect } = useCreateConversation();

  useEffect(() => {
    if (!open) return;
    setSearch('');
    setLoading(true);

    (async () => {
      // Fetch only internal team members (exclude clients)
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('user_id')
        .eq('role', 'internal');

      const internalIds = (roleData || [])
        .map(r => r.user_id)
        .filter(id => id !== currentUserId);

      if (internalIds.length === 0) {
        setUsers([]);
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from('profiles')
        .select('id, full_name, title, avatar_url')
        .in('id', internalIds)
        .order('full_name');

      setUsers(data || []);
      setLoading(false);
    })();
  }, [open, currentUserId]);

  const filtered = users.filter((u) =>
    u.full_name.toLowerCase().includes(search.toLowerCase()) ||
    u.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = async (userId: string) => {
    setCreating(userId);
    const convId = await createDirect(userId);
    setCreating(null);
    if (convId) {
      onCreated(convId);
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div
        className="w-full max-w-[400px] mx-4 rounded-2xl overflow-hidden flex flex-col"
        style={{
          background: '#ffffff',
          boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
          maxHeight: '70vh',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid #e2e8f0' }}>
          <div className="flex items-center gap-2.5">
            <div
              className="h-9 w-9 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #1a2b5e, #2e5096)' }}
            >
              <ChatCircle className="h-4 w-4 text-white" />
            </div>
            <div>
              <h3 className="text-[16px] font-extrabold" style={{ color: '#0a0f1e' }}>Nova conversa</h3>
              <p className="text-[12px]" style={{ color: '#718096' }}>Selecione um membro da equipe</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-colors hover:bg-[#f0f2f5]"
            style={{ color: '#718096' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* MagnifyingGlass */}
        <div className="px-4 py-3" style={{ borderBottom: '1px solid #f0f2f5' }}>
          <div
            className="flex items-center gap-2 rounded-xl px-3 py-2.5"
            style={{ background: '#f7f9fc', border: '1.5px solid #e2e8f0' }}
          >
            <MagnifyingGlass className="h-4 w-4 flex-shrink-0" style={{ color: '#a0aec0' }} />
            <input
              type="text"
              placeholder="Buscar por nome ou cargo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none outline-none w-full text-[14px]"
              style={{ color: '#1e2a3a' }}
              autoFocus
            />
          </div>
        </div>

        {/* User list */}
        <ScrollArea className="flex-1">
          <div className="px-2 py-1">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <SpinnerGap className="h-5 w-5 animate-spin" style={{ color: '#718096' }} />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-[14px] font-medium" style={{ color: '#718096' }}>
                  {search ? 'Nenhum resultado encontrado' : 'Nenhum membro disponível'}
                </p>
              </div>
            ) : (
              filtered.map((u) => (
                <button
                  key={u.id}
                  onClick={() => handleSelect(u.id)}
                  disabled={creating === u.id}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors hover:bg-[#f7f9fc] text-left"
                >
                  <UserAvatar
                    avatarUrl={u.avatar_url}
                    name={u.full_name}
                    className="h-10 w-10 rounded-full flex-shrink-0"
                    initialsClassName="text-[12px]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-semibold truncate" style={{ color: '#0a0f1e' }}>
                      {u.full_name}
                    </p>
                    {u.title && (
                      <p className="text-[12px] truncate" style={{ color: '#718096' }}>
                        {u.title}
                      </p>
                    )}
                  </div>
                  {creating === u.id ? (
                    <SpinnerGap className="h-4 w-4 animate-spin flex-shrink-0" style={{ color: '#1a2b5e' }} />
                  ) : (
                    <ChatCircle className="h-4 w-4 flex-shrink-0" style={{ color: '#a0aec0' }} />
                  )}
                </button>
              ))
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
