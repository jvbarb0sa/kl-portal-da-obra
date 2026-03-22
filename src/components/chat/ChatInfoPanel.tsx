import { X, UserPlus, LogOut, FileText, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/UserAvatar';
import { ChatConversation, getUserById, CURRENT_USER_ID } from './chatMockData';

interface ChatInfoPanelProps {
  conversation: ChatConversation;
  onClose: () => void;
}

export function ChatInfoPanel({ conversation, onClose }: ChatInfoPanelProps) {
  const isGroup = conversation.type !== 'direct';
  const otherUser = !isGroup ? getUserById(conversation.members.find((m) => m !== CURRENT_USER_ID) || '') : null;

  return (
    <div className="w-[260px] border-l border-border bg-card flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-sm font-semibold text-foreground">Detalhes</h3>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {isGroup ? (
            <>
              {/* Group info */}
              <div className="text-center">
                <div className="h-16 w-16 rounded-full bg-[hsl(var(--navy))]/10 flex items-center justify-center mx-auto mb-2">
                  <span className="text-lg font-bold text-[hsl(var(--navy))]">
                    {conversation.name.charAt(0)}
                  </span>
                </div>
                <h4 className="font-semibold text-foreground text-sm">{conversation.name}</h4>
                {conversation.description && (
                  <p className="text-[11px] text-muted-foreground mt-1">{conversation.description}</p>
                )}
              </div>

              <Separator />

              {/* Members */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    {conversation.members.length} membros
                  </p>
                  <Button variant="ghost" size="icon" className="h-6 w-6">
                    <UserPlus className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <div className="space-y-1.5">
                  {conversation.members.map((memberId) => {
                    const user = getUserById(memberId);
                    if (!user) return null;
                    const isAdmin = memberId === 'u1'; // Mock: first user is admin
                    return (
                      <div key={memberId} className="flex items-center gap-2 py-1">
                        <div className="relative">
                          <UserAvatar name={user.name} className="h-7 w-7 rounded-full" initialsClassName="text-[9px]" />
                          {user.online && (
                            <div className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-green-500 border border-card" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-foreground truncate">{user.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{user.role}</p>
                        </div>
                        {isAdmin && (
                          <Badge variant="secondary" className="text-[9px] px-1.5 py-0">Admin</Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <Separator />

              {/* Shared files (mock) */}
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Arquivos compartilhados
                </p>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 p-1.5 rounded-md hover:bg-muted/50 cursor-pointer">
                    <FileText className="h-4 w-4 text-destructive flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-foreground truncate">diagrama-unifilar-v3.pdf</p>
                      <p className="text-[10px] text-muted-foreground">4.7 MB</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-1.5 rounded-md hover:bg-muted/50 cursor-pointer">
                    <ImageIcon className="h-4 w-4 text-primary flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-foreground truncate">estoque-eletrodutos.jpg</p>
                      <p className="text-[10px] text-muted-foreground">2.3 MB</p>
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="w-full mt-2 text-xs h-7">
                  Ver todos os arquivos
                </Button>
              </div>

              <Separator />

              <Button variant="ghost" className="w-full text-destructive hover:text-destructive hover:bg-destructive/10 text-sm">
                <LogOut className="h-4 w-4 mr-2" /> Sair do grupo
              </Button>
            </>
          ) : (
            <>
              {/* Direct user info */}
              <div className="text-center">
                <UserAvatar name={otherUser?.name} className="h-16 w-16 rounded-full mx-auto mb-2" initialsClassName="text-lg" />
                <h4 className="font-semibold text-foreground text-sm">{otherUser?.name}</h4>
                <p className="text-xs text-muted-foreground">{otherUser?.role}</p>
                <p className={`text-[11px] mt-1 ${otherUser?.online ? 'text-green-600' : 'text-muted-foreground'}`}>
                  {otherUser?.online ? 'Online' : `Último acesso: ${otherUser?.lastSeen ? new Date(otherUser.lastSeen).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : 'desconhecido'}`}
                </p>
              </div>

              <Separator />

              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Arquivos compartilhados
                </p>
                <p className="text-xs text-muted-foreground">Nenhum arquivo compartilhado</p>
              </div>

              <Button variant="ghost" size="sm" className="w-full text-xs">
                Ver perfil completo
              </Button>
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
