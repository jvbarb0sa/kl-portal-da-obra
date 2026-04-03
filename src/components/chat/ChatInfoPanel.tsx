import { useState, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserAvatar } from '@/components/UserAvatar';
import { ChatConversation, ChatMessage } from '@/hooks/useChatData';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronRight, CheckSquare, Download, FileText, HardHat, Hash, Image as ImageIcon, Pin, LogOut, Loader2, UserPlus, X } from 'lucide-react';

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
      className="w-full md:w-[280px] flex flex-col h-full bg-background border-l border-border"
    >
      {/* Tab header */}
      <div className="flex items-center justify-between px-3 py-2.5 shrink-0 border-b border-border">
        <div className="flex gap-0.5">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="px-3 py-1.5 text-[12px] font-semibold transition-colors relative"
              style={{
                color: activeTab === tab.key ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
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
          className="h-7 w-7 rounded-lg flex items-center justify-center transition-colors text-muted-foreground hover:bg-muted hover:text-foreground"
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
        {activeTab === 'tasks' && <EmptyTab icon={<CheckSquare className="h-5 w-5 text-muted-foreground/40" />} title="Nenhuma tarefa criada" subtitle="Crie tarefas a partir das mensagens" />}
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
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (files.length === 0) {
    return <EmptyTab icon={<FileText className="h-5 w-5 text-muted-foreground/40" />} title="Nenhum arquivo compartilhado" />;
  }

  const images = files.filter((f) => f.type === 'image');
  const docs = files.filter((f) => f.type !== 'image');

  return (
    <div className="p-3 space-y-4">
      {/* Image grid */}
      {images.length > 0 && (
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.12em] mb-2 text-muted-foreground">
            IMAGENS ({images.length})
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {images.map((img) => (
              <a
                key={img.id}
                href={img.fileUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="aspect-square rounded-lg overflow-hidden block bg-muted"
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
          <p className="text-[9px] font-semibold uppercase tracking-[0.12em] mb-2 text-muted-foreground">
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
                  className="flex items-center gap-2.5 p-2 rounded-lg transition-colors hover:bg-muted"
                >
                  <div className="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${color}12` }}>
                    <FileText className="h-4 w-4" style={{ color }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold truncate text-foreground">
                      {doc.fileName}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {doc.fileSize} · {doc.senderName}
                    </p>
                  </div>
                  <Download className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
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
        <h4 className="font-semibold text-[15px] text-foreground">{conversation.name}</h4>
        {conversation.description && (
          <p className="text-[12px] mt-0.5 text-muted-foreground">{conversation.description}</p>
        )}
        <p className="text-[11px] mt-1 text-muted-foreground">{conversation.members.length} membros</p>
      </div>

      {pinnedMessages.length > 0 && (
        <Section title={`FIXADAS (${pinnedMessages.length})`} icon="📌">
          <div className="space-y-1.5">
            {pinnedMessages.map((pm) => (
              <div key={pm.id} className="p-2.5 rounded-lg" style={{ background: 'rgba(255,159,10,0.08)', border: '1px solid rgba(255,159,10,0.2)' }}>
                <p className="text-[11px] font-semibold text-foreground">{pm.senderName}</p>
                <p className="text-[12px] truncate mt-0.5 text-muted-foreground">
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
              className="flex items-center gap-2.5 py-2 px-2 rounded-lg transition-colors hover:bg-muted"
            >
              <UserAvatar avatarUrl={member.avatarUrl} name={member.profileName} className="h-8 w-8 rounded-full" initialsClassName="text-[10px]" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold truncate text-foreground">{member.profileName}</p>
                <p className="text-[11px] truncate text-muted-foreground">{member.profileTitle}</p>
              </div>
              {member.role === 'admin' && (
                <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md" style={{ background: 'hsl(var(--accent))', color: '#3b82f6' }}>Admin</span>
              )}
            </div>
          ))}
        </div>
        <ActionButton icon={<UserPlus className="h-3.5 w-3.5" />} label="Adicionar membro" />
      </Section>

      <div className="pt-1">
        <button
          className="w-full py-2 rounded-lg text-[13px] font-medium transition-colors flex items-center justify-center gap-1.5 text-destructive hover:bg-destructive/10"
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
        <h4 className="font-semibold text-[15px] text-foreground">{otherMember?.profileName}</h4>
        <p className="text-[12px] mt-0.5 text-muted-foreground">{otherMember?.profileTitle}</p>
      </div>
      <div className="h-px bg-border" />
      <button
        className="w-full py-2.5 rounded-lg text-[13px] font-medium transition-colors flex items-center justify-center gap-1.5 hover:bg-muted"
        style={{ color: '#3b82f6' }}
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
        <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{title}</p>
      </div>
      {children}
    </div>
  );
}

function ActionButton({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button
      className="w-full mt-2 py-2 rounded-lg text-[12px] font-semibold transition-colors flex items-center justify-center gap-1.5 border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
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
        <div className="h-10 w-10 rounded-[6px] flex items-center justify-center mb-3 bg-muted">{icon}</div>
        <p className="text-[13px] font-medium text-muted-foreground">{title}</p>
        {subtitle && <p className="text-[11px] mt-1 text-muted-foreground/60">{subtitle}</p>}
      </div>
    </div>
  );
}
