import { useState } from 'react';
import { X, UserPlus, LogOut, FileText, Image as ImageIcon, CheckSquare, HardHat, Pin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/UserAvatar';
import { ChatConversation, ChatMessage } from '@/hooks/useChatData';

type Tab = 'details' | 'files' | 'tasks';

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
    <div className="w-full md:w-[280px] flex flex-col h-full bg-white" style={{ borderLeft: '1px solid #e2e8f0' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid #e2e8f0' }}>
        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="px-2.5 py-1.5 text-[12px] font-semibold transition-colors"
              style={{
                color: activeTab === tab.key ? '#1a2b5e' : '#718096',
                borderBottom: activeTab === tab.key ? '2px solid #1a2b5e' : '2px solid transparent',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          onClick={onClose}
          className="h-7 w-7 rounded-lg flex items-center justify-center transition-colors hover:bg-[#f0f2f5]"
          style={{ color: '#718096' }}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <ScrollArea className="flex-1">
        {activeTab === 'details' && (
          <div className="p-4 space-y-4">
            {isGroup ? (
              <>
                {/* Group avatar */}
                <div className="text-center">
                  <div
                    className="h-[60px] w-[60px] rounded-full flex items-center justify-center mx-auto mb-2"
                    style={{ background: 'linear-gradient(135deg, #1a2b5e, #243d7a)' }}
                  >
                    <HardHat className="h-7 w-7 text-white" />
                  </div>
                  <h4 className="font-bold text-[16px]" style={{ color: '#0a0f1e' }}>
                    {conversation.name}
                  </h4>
                  {conversation.description && (
                    <p className="text-[13px] italic mt-1" style={{ color: '#4a5568' }}>
                      {conversation.description}
                    </p>
                  )}
                  <p className="text-[12px] mt-1" style={{ color: '#718096' }}>
                    {conversation.members.length} membros
                  </p>
                </div>

                {/* Pinned messages */}
                {pinnedMessages.length > 0 && (
                  <>
                    <div>
                      <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] mb-2" style={{ color: '#a0aec0' }}>
                        📌 FIXADAS ({pinnedMessages.length})
                      </p>
                      <div className="space-y-1">
                        {pinnedMessages.map((pm) => (
                          <div key={pm.id} className="p-2 rounded-lg" style={{ background: '#fffbeb', border: '1px solid #fde68a' }}>
                            <p className="text-[11px] font-bold" style={{ color: '#1a2b5e' }}>{pm.senderName}</p>
                            <p className="text-[12px] truncate" style={{ color: '#4a5568' }}>
                              {pm.type !== 'text' ? '📎 Arquivo' : pm.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div style={{ height: '1px', background: '#e2e8f0' }} />
                  </>
                )}

                <div style={{ height: '1px', background: '#e2e8f0' }} />

                {/* Members */}
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] mb-2" style={{ color: '#a0aec0' }}>
                    MEMBROS
                  </p>
                  <div className="space-y-1">
                    {conversation.members.map((member) => (
                      <div key={member.userId} className="flex items-center gap-2 py-1.5 px-1 rounded-lg hover:bg-[#f7f9fc] transition-colors">
                        <div className="relative">
                          <UserAvatar
                            avatarUrl={member.avatarUrl}
                            name={member.profileName}
                            className="h-8 w-8 rounded-full"
                            initialsClassName="text-[10px]"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-semibold truncate" style={{ color: '#0a0f1e' }}>
                            {member.profileName}
                          </p>
                          <p className="text-[11px] truncate" style={{ color: '#718096' }}>
                            {member.profileTitle}
                          </p>
                        </div>
                        {member.role === 'admin' && (
                          <span
                            className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                            style={{ background: 'hsl(220 45% 96%)', color: '#1a2b5e' }}
                          >
                            Admin
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                  <button
                    className="w-full mt-2 py-2 rounded-lg text-[13px] font-semibold transition-colors"
                    style={{ border: '1px solid #e2e8f0', color: '#1a2b5e' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#f7f9fc')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <UserPlus className="h-4 w-4 inline mr-2" />
                    Adicionar membro
                  </button>
                </div>

                <div style={{ height: '1px', background: '#e2e8f0' }} />

                <button
                  className="w-full py-2 rounded-lg text-[13px] font-medium transition-colors"
                  style={{ color: '#ef4444' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#fef2f2')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <LogOut className="h-4 w-4 inline mr-2" /> Sair do grupo
                </button>
              </>
            ) : (
              <>
                <div className="text-center">
                  <UserAvatar
                    avatarUrl={otherMember?.avatarUrl}
                    name={otherMember?.profileName}
                    className="h-16 w-16 rounded-full mx-auto mb-2"
                    initialsClassName="text-lg"
                  />
                  <h4 className="font-bold text-[14px]" style={{ color: '#0a0f1e' }}>
                    {otherMember?.profileName}
                  </h4>
                  <p className="text-[12px]" style={{ color: '#718096' }}>
                    {otherMember?.profileTitle}
                  </p>
                </div>

                <div style={{ height: '1px', background: '#e2e8f0' }} />

                <button
                  className="w-full py-2 rounded-lg text-[13px] font-medium transition-colors"
                  style={{ color: '#1a2b5e' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#f7f9fc')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  Ver perfil completo
                </button>
              </>
            )}
          </div>
        )}

        {activeTab === 'files' && (
          <div className="p-4">
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-10 w-10 rounded-xl flex items-center justify-center mb-3" style={{ background: '#f0f2f5' }}>
                <FileText className="h-5 w-5" style={{ color: '#a0aec0' }} />
              </div>
              <p className="text-[13px] font-medium" style={{ color: '#718096' }}>
                Nenhum arquivo compartilhado ainda
              </p>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="p-4">
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-10 w-10 rounded-xl flex items-center justify-center mb-3" style={{ background: '#f0f2f5' }}>
                <CheckSquare className="h-5 w-5" style={{ color: '#a0aec0' }} />
              </div>
              <p className="text-[13px] font-medium mb-1" style={{ color: '#718096' }}>
                Nenhuma tarefa criada
              </p>
              <p className="text-[11px]" style={{ color: '#a0aec0' }}>
                Crie tarefas a partir das mensagens
              </p>
            </div>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
