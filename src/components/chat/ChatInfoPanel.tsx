import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserAvatar } from '@/components/UserAvatar';
import { ChatConversation, ChatMessage } from '@/hooks/useChatData';
import { supabase } from '@/integrations/supabase/client';
import {
  ChevronRight, CheckSquare, Download, FileText, HardHat, Hash,
  Image as ImageIcon, Pin, LogOut, Loader2, UserPlus, X, Shield,
  Bell, BellOff, Search, MoreHorizontal, Sparkles, ListChecks,
  FolderOpen, Users, MessageCircle, Calendar,
} from 'lucide-react';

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

const tabIcons: Record<Tab, React.ReactNode> = {
  details: <Users className="h-3.5 w-3.5" />,
  files: <FolderOpen className="h-3.5 w-3.5" />,
  tasks: <ListChecks className="h-3.5 w-3.5" />,
};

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
    <motion.div
      initial={{ x: 20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 20, opacity: 0 }}
      transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="w-full md:w-[300px] flex flex-col h-full border-l"
      style={{
        background: 'hsl(var(--background))',
        borderColor: 'hsl(var(--border) / 0.5)',
      }}
    >
      {/* Header with frosted glass */}
      <div
        className="shrink-0"
        style={{
          background: 'hsl(var(--background) / 0.85)',
          backdropFilter: 'blur(12px) saturate(1.4)',
          borderBottom: '1px solid hsl(var(--border) / 0.4)',
        }}
      >
        {/* Title row */}
        <div className="flex items-center justify-between px-4 pt-3 pb-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            Informações
          </p>
          <button
            onClick={onClose}
            className="h-7 w-7 rounded-[6px] flex items-center justify-center transition-all text-muted-foreground hover:bg-muted hover:text-foreground active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab pills */}
        <div className="flex gap-1 px-4 pb-3 pt-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[11px] font-semibold transition-all relative"
              style={{
                background: activeTab === tab.key ? 'hsl(var(--primary) / 0.1)' : 'transparent',
                color: activeTab === tab.key ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))',
              }}
            >
              {tabIcons[tab.key]}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <ScrollArea className="flex-1">
        <AnimatePresence mode="wait">
          {activeTab === 'details' && (
            <motion.div
              key="details"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="p-4 space-y-4"
            >
              {isGroup ? (
                <GroupDetails conversation={conversation} pinnedMessages={pinnedMessages} />
              ) : (
                <DirectDetails otherMember={otherMember} />
              )}
            </motion.div>
          )}

          {activeTab === 'files' && (
            <motion.div
              key="files"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
            >
              <FilesTab conversationId={conversation.id} />
            </motion.div>
          )}

          {activeTab === 'tasks' && (
            <motion.div
              key="tasks"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
            >
              <EmptyTab
                icon={<CheckSquare className="h-5 w-5" />}
                title="Nenhuma tarefa criada"
                subtitle="Crie tarefas a partir das mensagens"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </ScrollArea>
    </motion.div>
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
      <div className="flex flex-col items-center justify-center py-16 gap-2">
        <div className="h-10 w-10 rounded-[6px] flex items-center justify-center bg-muted/50">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
        <p className="text-[11px] text-muted-foreground">Carregando arquivos…</p>
      </div>
    );
  }

  if (files.length === 0) {
    return <EmptyTab icon={<FolderOpen className="h-5 w-5" />} title="Nenhum arquivo compartilhado" subtitle="Imagens e documentos enviados aparecerão aqui" />;
  }

  const images = files.filter((f) => f.type === 'image');
  const docs = files.filter((f) => f.type !== 'image');

  return (
    <div className="p-4 space-y-5">
      {/* Image grid */}
      {images.length > 0 && (
        <div>
          <SectionHeader title={`Imagens`} count={images.length} icon={<ImageIcon className="h-3 w-3" />} />
          <div className="grid grid-cols-3 gap-1.5 mt-2">
            {images.map((img, i) => (
              <motion.a
                key={img.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
                href={img.fileUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="aspect-square rounded-[6px] overflow-hidden block bg-muted ring-1 ring-border/30 hover:ring-primary/40 transition-all group"
              >
                <img
                  src={img.fileUrl || ''}
                  alt={img.fileName || ''}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </motion.a>
            ))}
          </div>
        </div>
      )}

      {/* Documents */}
      {docs.length > 0 && (
        <div>
          <SectionHeader title={`Documentos`} count={docs.length} icon={<FileText className="h-3 w-3" />} />
          <div className="space-y-1 mt-2">
            {docs.map((doc, i) => {
              const ext = doc.fileName?.split('.').pop()?.toUpperCase() || 'FILE';
              const colorMap: Record<string, string> = {
                PDF: 'hsl(0 72% 51%)',
                XLSX: 'hsl(142 71% 45%)',
                XLS: 'hsl(142 71% 45%)',
                DOC: 'hsl(217 91% 60%)',
                DOCX: 'hsl(217 91% 60%)',
              };
              const color = colorMap[ext] || 'hsl(var(--primary))';
              return (
                <motion.a
                  key={doc.id}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  href={doc.fileUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 p-2.5 rounded-[6px] transition-all hover:bg-muted/80 group ring-1 ring-transparent hover:ring-border/40"
                >
                  <div
                    className="h-9 w-9 rounded-[6px] flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105"
                    style={{ background: `color-mix(in srgb, ${color} 12%, transparent)` }}
                  >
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
                  <Download className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground/40 group-hover:text-foreground transition-colors" />
                </motion.a>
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
      {/* Hero card */}
      <div
        className="rounded-[6px] overflow-hidden"
        style={{
          background: 'hsl(var(--muted) / 0.4)',
          border: '1px solid hsl(var(--border) / 0.5)',
        }}
      >
        {/* Gradient banner */}
        <div
          className="h-16 relative"
          style={{
            background: conversation.type === 'channel'
              ? 'linear-gradient(135deg, #e8472a 0%, #d03d22 50%, #b8301a 100%)'
              : 'linear-gradient(135deg, #122044 0%, #1a2b5e 50%, #243d7a 100%)',
          }}
        >
          <div className="absolute inset-0 opacity-20" style={{
            backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(255,255,255,0.3), transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.2), transparent 50%)',
          }} />
        </div>

        {/* Icon + info overlapping banner */}
        <div className="px-4 pb-4 -mt-7 relative">
          <div
            className="h-14 w-14 rounded-[10px] flex items-center justify-center shadow-lg ring-[3px]"
            style={{
              background: conversation.type === 'channel'
                ? 'linear-gradient(135deg, #e8472a, #d03d22)'
                : 'linear-gradient(135deg, #1a2b5e, #243d7a)',
              '--tw-ring-color': 'hsl(var(--background))',
            }}
          >
            {conversation.type === 'channel'
              ? <Hash className="h-6 w-6 text-white" />
              : <HardHat className="h-6 w-6 text-white" />
            }
          </div>

          <h4 className="font-semibold text-[15px] text-foreground mt-3">{conversation.name}</h4>
          {conversation.description && (
            <p className="text-[11px] mt-1 text-muted-foreground leading-relaxed">{conversation.description}</p>
          )}

          {/* Quick stats */}
          <div className="flex items-center gap-3 mt-3">
            <QuickStat icon={<Users className="h-3 w-3" />} value={`${conversation.members.length}`} label="membros" />
            {pinnedMessages.length > 0 && (
              <QuickStat icon={<Pin className="h-3 w-3" />} value={`${pinnedMessages.length}`} label="fixadas" />
            )}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-3 gap-1.5">
        <QuickAction icon={<BellOff className="h-3.5 w-3.5" />} label="Silenciar" />
        <QuickAction icon={<Search className="h-3.5 w-3.5" />} label="Buscar" />
        <QuickAction icon={<MoreHorizontal className="h-3.5 w-3.5" />} label="Mais" />
      </div>

      {/* Pinned messages */}
      {pinnedMessages.length > 0 && (
        <div>
          <SectionHeader title="Fixadas" count={pinnedMessages.length} icon={<Pin className="h-3 w-3" />} />
          <div className="space-y-1.5 mt-2">
            {pinnedMessages.map((pm, i) => (
              <motion.div
                key={pm.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-3 rounded-[6px] transition-all hover:ring-1 cursor-pointer"
                style={{
                  background: 'hsl(var(--accent) / 0.5)',
                  border: '1px solid hsl(var(--border) / 0.4)',
                }}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <Pin className="h-2.5 w-2.5 text-primary/60" />
                  <p className="text-[10px] font-semibold text-foreground/80">{pm.senderName}</p>
                </div>
                <p className="text-[12px] truncate text-muted-foreground leading-relaxed">
                  {pm.type !== 'text' ? '📎 Arquivo' : pm.content}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Members */}
      <div>
        <SectionHeader title="Membros" count={conversation.members.length} icon={<Users className="h-3 w-3" />} />
        <div className="space-y-0.5 mt-2">
          {conversation.members.map((member, i) => (
            <motion.div
              key={member.userId}
              initial={{ opacity: 0, x: 6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex items-center gap-2.5 py-2 px-2.5 rounded-[6px] transition-all hover:bg-muted/80 cursor-pointer group"
            >
              <div className="relative">
                <UserAvatar avatarUrl={member.avatarUrl} name={member.profileName} className="h-8 w-8 rounded-full" initialsClassName="text-[10px]" />
                <div
                  className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2"
                  style={{
                    background: 'hsl(142 71% 45%)',
                    '--tw-ring-color': 'hsl(var(--background))',
                  }}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold truncate text-foreground group-hover:text-primary transition-colors">{member.profileName}</p>
                <p className="text-[10px] truncate text-muted-foreground">{member.profileTitle}</p>
              </div>
              {member.role === 'admin' && (
                <span
                  className="text-[9px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1"
                  style={{
                    background: 'hsl(var(--primary) / 0.1)',
                    color: 'hsl(var(--primary))',
                  }}
                >
                  <Shield className="h-2.5 w-2.5" />
                  Admin
                </span>
              )}
            </motion.div>
          ))}
        </div>

        <button
          className="w-full mt-2.5 py-2.5 rounded-[6px] text-[11px] font-semibold transition-all flex items-center justify-center gap-1.5 active:scale-[0.985]"
          style={{
            background: 'hsl(var(--primary) / 0.08)',
            color: 'hsl(var(--primary))',
            border: '1px solid hsl(var(--primary) / 0.15)',
          }}
        >
          <UserPlus className="h-3.5 w-3.5" />
          Adicionar membro
        </button>
      </div>

      {/* Leave */}
      <div className="pt-2 pb-2">
        <div className="h-px mb-3" style={{ background: 'hsl(var(--border) / 0.4)' }} />
        <button
          className="w-full py-2.5 rounded-[6px] text-[12px] font-medium transition-all flex items-center justify-center gap-1.5 text-destructive hover:bg-destructive/8 active:scale-[0.985]"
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
      {/* Profile hero card */}
      <div
        className="rounded-[6px] overflow-hidden"
        style={{
          background: 'hsl(var(--muted) / 0.4)',
          border: '1px solid hsl(var(--border) / 0.5)',
        }}
      >
        {/* Gradient banner */}
        <div
          className="h-20 relative"
          style={{
            background: 'linear-gradient(135deg, #122044 0%, #1a2b5e 60%, #2a4d8e 100%)',
          }}
        >
          <div className="absolute inset-0 opacity-20" style={{
            backgroundImage: 'radial-gradient(circle at 30% 70%, rgba(255,255,255,0.3), transparent 50%)',
          }} />
        </div>

        <div className="px-4 pb-4 -mt-8 relative text-center">
          <div className="inline-block ring-[3px] rounded-full" style={{ '--tw-ring-color': 'hsl(var(--background))' } as React.CSSProperties}>
            <UserAvatar
              avatarUrl={otherMember?.avatarUrl}
              name={otherMember?.profileName}
              className="h-16 w-16 rounded-full shadow-lg"
              initialsClassName="text-lg"
            />
          </div>
          <h4 className="font-semibold text-[15px] text-foreground mt-2.5">{otherMember?.profileName}</h4>
          <p className="text-[11px] mt-0.5 text-muted-foreground">{otherMember?.profileTitle}</p>

          {/* Online indicator */}
          <div className="flex items-center justify-center gap-1.5 mt-2">
            <div className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: 'hsl(142 71% 45%)' }} />
            <span className="text-[10px] font-medium" style={{ color: 'hsl(142 71% 45%)' }}>Online agora</span>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-3 gap-1.5">
        <QuickAction icon={<MessageCircle className="h-3.5 w-3.5" />} label="Mensagem" />
        <QuickAction icon={<BellOff className="h-3.5 w-3.5" />} label="Silenciar" />
        <QuickAction icon={<Search className="h-3.5 w-3.5" />} label="Buscar" />
      </div>

      {/* Info section */}
      <div
        className="rounded-[6px] p-3 space-y-3"
        style={{
          background: 'hsl(var(--muted) / 0.3)',
          border: '1px solid hsl(var(--border) / 0.4)',
        }}
      >
        <InfoRow label="Cargo" value={otherMember?.profileTitle || '—'} />
      </div>

      <button
        className="w-full py-2.5 rounded-[6px] text-[12px] font-semibold transition-all flex items-center justify-center gap-1.5 active:scale-[0.985] group"
        style={{
          background: 'hsl(var(--primary) / 0.08)',
          color: 'hsl(var(--primary))',
          border: '1px solid hsl(var(--primary) / 0.15)',
        }}
      >
        Ver perfil completo
        <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
      </button>
    </>
  );
}

/* ── Shared sub-components ── */

function SectionHeader({ title, count, icon }: { title: string; count?: number; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1.5">
      {icon && <span className="text-muted-foreground/50">{icon}</span>}
      <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{title}</p>
      {count !== undefined && (
        <span className="text-[9px] font-mono-data font-semibold text-muted-foreground/50 ml-auto">{count}</span>
      )}
    </div>
  );
}

function QuickStat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-muted-foreground/50">{icon}</span>
      <span className="text-[11px] font-semibold font-mono-data text-foreground">{value}</span>
      <span className="text-[10px] text-muted-foreground">{label}</span>
    </div>
  );
}

function QuickAction({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button
      className="flex flex-col items-center gap-1.5 py-3 rounded-[6px] transition-all hover:bg-muted/80 active:scale-95 group"
      style={{ border: '1px solid hsl(var(--border) / 0.4)' }}
    >
      <span className="text-muted-foreground group-hover:text-foreground transition-colors">{icon}</span>
      <span className="text-[9px] font-semibold text-muted-foreground group-hover:text-foreground transition-colors">{label}</span>
    </button>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] text-muted-foreground">{label}</span>
      <span className="text-[11px] font-semibold text-foreground">{value}</span>
    </div>
  );
}

function EmptyTab({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="p-4">
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div
          className="h-12 w-12 rounded-[10px] flex items-center justify-center mb-3 text-muted-foreground/30"
          style={{
            background: 'hsl(var(--muted) / 0.5)',
            border: '1px solid hsl(var(--border) / 0.3)',
          }}
        >
          {icon}
        </div>
        <p className="text-[12px] font-semibold text-muted-foreground/70">{title}</p>
        {subtitle && <p className="text-[10px] mt-1.5 text-muted-foreground/40 max-w-[180px] leading-relaxed">{subtitle}</p>}
      </div>
    </div>
  );
}
