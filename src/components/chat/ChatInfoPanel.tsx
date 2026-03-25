import { useState, useEffect } from 'react';
import { X, UserPlus, LogOut, FileText, CheckSquare, HardHat, Pin, Hash, ChevronRight, Download, Image as ImageIcon, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserAvatar } from '@/components/UserAvatar';
import { ChatConversation, ChatMessage } from '@/hooks/useChatData';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

type Tab = 'details' | 'files' | 'tasks';

interface FileMessage {
  id: string;
  type: string;
  fileUrl: string | null;
  fileName: string | null;
  fileSize: string | null;
  senderName: string;
  createdAt: string;
}

interface ChatInfoPanelProps {
  conversation: ChatConversation;
  onClose: () => void;
  currentUserId: string;
  pinnedMessages?: ChatMessage[];
}

export function ChatInfoPanel({ conversation, onClose, currentUserId, pinnedMessages = [] }: ChatInfoPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>('details');
  const isGroup = conversation.type !== 'direct';
  const otherMember = !isGroup ? conversation.members.find((m) => m.userId !== currentUserId) : null;

  const tabs: { key: Tab; label: string }[] = [
    { key: 'details', label: 'Detalhes' },
    { key: 'files', label: 'Arquivos' },
    { key: 'tasks', label: 'Tarefas' },
  ];

  return (
    <div
      className="w-full md:w-[280px] flex flex-col h-full"
      style={{ background: '#ffffff', borderLeft: '1px solid #e5e7eb' }}
    >
      {/* Tab header */}
      <div className="flex items-center justify-between px-3 py-2.5 shrink-0" style={{ borderBottom: '1px solid #e5e7eb' }}>
        <div className="flex gap-0.5">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="px-3 py-1.5 text-[12px] font-semibold transition-colors relative"
              style={{
                color: activeTab === tab.key ? '#1a1a1a' : '#9ca3af',
              }}
            >
              {tab.label}
              {activeTab === tab.key && (
                <div
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] rounded-full"
                  style={{ width: '70%', background: '#3b82f6' }}
                />
              )}
            </button>
          ))}
        </div>
        <button
          onClick={onClose}
          className="h-7 w-7 rounded-lg flex items-center justify-center transition-colors"
          style={{ color: '#9ca3af' }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#f3f4f6'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <ScrollArea className="flex-1">
        {activeTab === 'details' && (
          <div className="p-4 space-y-5">
            {isGroup ? (
              <GroupDetails conversation={conversation} pinnedMessages={pinnedMessages} />
            ) : (
              <DirectDetails otherMember={otherMember} />
            )}
          </div>
        )}

        {activeTab === 'files' && <FilesTab conversationId={conversation.id} />}
        {activeTab === 'tasks' && <EmptyTab icon={<CheckSquare className="h-5 w-5" style={{ color: '#d1d5db' }} />} title="Nenhuma tarefa criada" subtitle="Crie tarefas a partir das mensagens" />}
      </ScrollArea>
    </div>
  );
}

/* ── Files Tab ── */
function FilesTab({ conversationId }: { conversationId: string }) {
  const [files, setFiles] = useState<FileMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFiles() {
      setLoading(true);
      const { data } = await supabase
        .from('messages')
        .select('id, type, file_url, file_name, file_size, created_at, sender_id')
        .eq('conversation_id', conversationId)
        .is('deleted_at', null)
        .in('type', ['image', 'pdf', 'file'])
        .order('created_at', { ascending: false });

      if (!data || data.length === 0) {
        setFiles([]);
        setLoading(false);
        return;
      }

      // Fetch sender profiles
      const senderIds = [...new Set(data.map((d) => d.sender_id).filter(Boolean))] as string[];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', senderIds);

      const profileMap = new Map((profiles || []).map((p) => [p.id, p.full_name]));

      setFiles(data.map((d) => ({
        id: d.id,
        type: d.type,
        fileUrl: d.file_url,
        fileName: d.file_name,
        fileSize: d.file_size,
        senderName: profileMap.get(d.sender_id || '') || 'Desconhecido',
        createdAt: d.created_at,
      })));
      setLoading(false);
    }
    fetchFiles();
  }, [conversationId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-14">
        <Loader2 className="h-5 w-5 animate-spin" style={{ color: '#9ca3af' }} />
      </div>
    );
  }

  if (files.length === 0) {
    return <EmptyTab icon={<FileText className="h-5 w-5" style={{ color: '#d1d5db' }} />} title="Nenhum arquivo compartilhado" />;
  }

  // Group by month
  const grouped: { label: string; items: FileMessage[] }[] = [];
  for (const file of files) {
    const monthLabel = format(new Date(file.createdAt), "MMMM 'de' yyyy", { locale: ptBR });
    const capitalLabel = monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1);
    const existing = grouped.find((g) => g.label === capitalLabel);
    if (existing) {
      existing.items.push(file);
    } else {
      grouped.push({ label: capitalLabel, items: [file] });
    }
  }

  const images = files.filter((f) => f.type === 'image');
  const docs = files.filter((f) => f.type !== 'image');

  return (
    <div className="p-3 space-y-4">
      {/* Image grid */}
      {images.length > 0 && (
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.12em] mb-2" style={{ color: '#9ca3af' }}>
            IMAGENS ({images.length})
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {images.map((img) => (
              <a
                key={img.id}
                href={img.fileUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="aspect-square rounded-lg overflow-hidden block"
                style={{ background: '#f3f4f6' }}
              >
                <img
                  src={img.fileUrl || ''}
                  alt={img.fileName || ''}
                  className="w-full h-full object-cover hover:opacity-90 transition-opacity"
                />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Documents */}
      {docs.length > 0 && (
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.12em] mb-2" style={{ color: '#9ca3af' }}>
            DOCUMENTOS ({docs.length})
          </p>
          <div className="space-y-1">
            {docs.map((doc) => {
              const ext = doc.fileName?.split('.').pop()?.toUpperCase() || 'FILE';
              const color = ext === 'PDF' ? '#dc2626' : ext === 'XLSX' || ext === 'XLS' ? '#16a34a' : '#3b82f6';
              return (
                <a
                  key={doc.id}
                  href={doc.fileUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 p-2 rounded-lg transition-colors"
                  onMouseEnter={(e) => { e.currentTarget.style.background = '#f9fafb'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  <div className="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${color}12` }}>
                    <FileText className="h-4 w-4" style={{ color }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold truncate" style={{ color: '#1a1a1a' }}>
                      {doc.fileName}
                    </p>
                    <p className="text-[10px]" style={{ color: '#9ca3af' }}>
                      {doc.fileSize} · {doc.senderName}
                    </p>
                  </div>
                  <Download className="h-3.5 w-3.5 flex-shrink-0" style={{ color: '#9ca3af' }} />
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Group details ── */
function GroupDetails({ conversation, pinnedMessages }: { conversation: ChatConversation; pinnedMessages: ChatMessage[] }) {
  return (
    <>
      <div className="text-center pb-1">
        <div
          className="h-14 w-14 rounded-[10px] flex items-center justify-center mx-auto mb-2.5"
          style={{
            background: conversation.type === 'channel'
              ? 'linear-gradient(135deg, #e8472a, #d03d22)'
              : 'linear-gradient(135deg, #1a2b5e, #243d7a)',
          }}
        >
          {conversation.type === 'channel'
            ? <Hash className="h-6 w-6 text-white" />
            : <HardHat className="h-6 w-6 text-white" />
          }
        </div>
        <h4 className="font-bold text-[15px]" style={{ color: '#1a1a1a' }}>{conversation.name}</h4>
        {conversation.description && (
          <p className="text-[12px] mt-0.5" style={{ color: '#6b7280' }}>{conversation.description}</p>
        )}
        <p className="text-[11px] mt-1" style={{ color: '#9ca3af' }}>{conversation.members.length} membros</p>
      </div>

      {pinnedMessages.length > 0 && (
        <Section title={`FIXADAS (${pinnedMessages.length})`} icon="📌">
          <div className="space-y-1.5">
            {pinnedMessages.map((pm) => (
              <div key={pm.id} className="p-2.5 rounded-lg" style={{ background: '#fffbeb', border: '1px solid #fde68a' }}>
                <p className="text-[11px] font-semibold" style={{ color: '#1a1a1a' }}>{pm.senderName}</p>
                <p className="text-[12px] truncate mt-0.5" style={{ color: '#6b7280' }}>
                  {pm.type !== 'text' ? '📎 Arquivo' : pm.content}
                </p>
              </div>
            ))}
          </div>
        </Section>
      )}

      <Section title="MEMBROS">
        <div className="space-y-0.5">
          {conversation.members.map((member) => (
            <div
              key={member.userId}
              className="flex items-center gap-2.5 py-2 px-2 rounded-lg transition-colors"
              onMouseEnter={(e) => { e.currentTarget.style.background = '#f9fafb'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
            >
              <UserAvatar avatarUrl={member.avatarUrl} name={member.profileName} className="h-8 w-8 rounded-full" initialsClassName="text-[10px]" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold truncate" style={{ color: '#1a1a1a' }}>{member.profileName}</p>
                <p className="text-[11px] truncate" style={{ color: '#9ca3af' }}>{member.profileTitle}</p>
              </div>
              {member.role === 'admin' && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md" style={{ background: '#eff6ff', color: '#3b82f6' }}>Admin</span>
              )}
            </div>
          ))}
        </div>
        <ActionButton icon={<UserPlus className="h-3.5 w-3.5" />} label="Adicionar membro" />
      </Section>

      <div className="pt-1">
        <button
          className="w-full py-2 rounded-lg text-[13px] font-medium transition-colors flex items-center justify-center gap-1.5"
          style={{ color: '#ef4444' }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#fef2f2'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
        >
          <LogOut className="h-3.5 w-3.5" />
          Sair do grupo
        </button>
      </div>
    </>
  );
}

/* ── Direct message details ── */
function DirectDetails({ otherMember }: { otherMember: ChatConversation['members'][0] | null | undefined }) {
  return (
    <>
      <div className="text-center pb-1">
        <UserAvatar avatarUrl={otherMember?.avatarUrl} name={otherMember?.profileName} className="h-16 w-16 rounded-full mx-auto mb-2.5" initialsClassName="text-lg" />
        <h4 className="font-bold text-[15px]" style={{ color: '#1a1a1a' }}>{otherMember?.profileName}</h4>
        <p className="text-[12px] mt-0.5" style={{ color: '#9ca3af' }}>{otherMember?.profileTitle}</p>
      </div>
      <div style={{ height: '1px', background: '#f3f4f6' }} />
      <button
        className="w-full py-2.5 rounded-lg text-[13px] font-medium transition-colors flex items-center justify-center gap-1.5"
        style={{ color: '#3b82f6' }}
        onMouseEnter={(e) => { e.currentTarget.style.background = '#eff6ff'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
      >
        Ver perfil completo
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </>
  );
}

/* ── Shared sub-components ── */
function Section({ title, icon, children }: { title: string; icon?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-1 mb-2">
        {icon && <span className="text-[10px]">{icon}</span>}
        <p className="text-[9px] font-bold uppercase tracking-[0.12em]" style={{ color: '#9ca3af' }}>{title}</p>
      </div>
      {children}
    </div>
  );
}

function ActionButton({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button
      className="w-full mt-2 py-2 rounded-lg text-[12px] font-semibold transition-colors flex items-center justify-center gap-1.5"
      style={{ border: '1px solid #e5e7eb', color: '#6b7280' }}
      onMouseEnter={(e) => { e.currentTarget.style.background = '#f9fafb'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
    >
      {icon}
      {label}
    </button>
  );
}

function EmptyTab({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="p-4">
      <div className="flex flex-col items-center justify-center py-14 text-center">
        <div className="h-10 w-10 rounded-xl flex items-center justify-center mb-3" style={{ background: '#f9fafb' }}>{icon}</div>
        <p className="text-[13px] font-medium" style={{ color: '#9ca3af' }}>{title}</p>
        {subtitle && <p className="text-[11px] mt-1" style={{ color: '#d1d5db' }}>{subtitle}</p>}
      </div>
    </div>
  );
}
