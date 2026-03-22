import { X, UserPlus, LogOut, FileText, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/UserAvatar';
import { ChatConversation } from '@/hooks/useChatData';

interface ChatInfoPanelProps {
  conversation: ChatConversation;
  onClose: () => void;
  currentUserId: string;
}

export function ChatInfoPanel({ conversation, onClose, currentUserId }: ChatInfoPanelProps) {
  const isGroup = conversation.type !== 'direct';
  const otherMember = !isGroup ? conversation.members.find((m) => m.userId !== currentUserId) : null;

  return (
    <div className="w-[260px] border-l border-border bg-card flex flex-col h-full">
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
              <div className="text-center">
                <div className="h-16 w-16 rounded-full bg-[hsl(var(--navy))]/10 flex items-center justify-center mx-auto mb-2">
                  <span className="text-lg font-bold text-[hsl(var(--navy))]">
                    {(conversation.name || 'G').charAt(0)}
                  </span>
                </div>
                <h4 className="font-semibold text-foreground text-sm">{conversation.name}</h4>
                {conversation.description && (
                  <p className="text-[11px] text-muted-foreground mt-1">{conversation.description}</p>
                )}
              </div>

              <Separator />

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
                  {conversation.members.map((member) => (
                    <div key={member.userId} className="flex items-center gap-2 py-1">
                      <UserAvatar avatarUrl={member.avatarUrl} name={member.profileName} className="h-7 w-7 rounded-full" initialsClassName="text-[9px]" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-foreground truncate">{member.profileName}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{member.profileTitle}</p>
                      </div>
                      {member.role === 'admin' && (
                        <Badge variant="secondary" className="text-[9px] px-1.5 py-0">Admin</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <Button variant="ghost" className="w-full text-destructive hover:text-destructive hover:bg-destructive/10 text-sm">
                <LogOut className="h-4 w-4 mr-2" /> Sair do grupo
              </Button>
            </>
          ) : (
            <>
              <div className="text-center">
                <UserAvatar avatarUrl={otherMember?.avatarUrl} name={otherMember?.profileName} className="h-16 w-16 rounded-full mx-auto mb-2" initialsClassName="text-lg" />
                <h4 className="font-semibold text-foreground text-sm">{otherMember?.profileName}</h4>
                <p className="text-xs text-muted-foreground">{otherMember?.profileTitle}</p>
              </div>

              <Separator />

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
