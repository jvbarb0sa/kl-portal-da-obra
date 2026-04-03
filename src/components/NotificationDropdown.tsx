import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { playNotificationSound } from '@/lib/notificationSound';
import { useNotificationStore, markAsRead, markAllAsRead, addNotification, getNotifications } from '@/stores/notificationStore';
import { getStoreStages } from '@/stores/projectStore';
import { useProjectStore } from '@/stores/projectStore';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Popover, PopoverContent, PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bell, MessageSquare, CheckSquare, DollarSign, FileText, Settings, Phone, ShieldCheck, Layers, MessageCircle } from 'lucide-react';

const typeIcon: Record<string, typeof Bell> = {
  update: MessageSquare,
  stage: Layers,
  document: FileText,
  call: Phone,
  cost: DollarSign,
  system: Settings,
  checklist: CheckSquare,
  approval: ShieldCheck,
  message: MessageCircle,
};

const typeColor: Record<string, string> = {
  update: 'bg-primary/10 text-primary',
  stage: 'bg-chart-2/10 text-chart-2',
  document: 'bg-status-active/10 text-status-active',
  call: 'bg-chart-4/10 text-chart-4',
  cost: 'bg-status-risk/10 text-status-risk',
  system: 'bg-muted text-muted-foreground',
  checklist: 'bg-chart-2/10 text-chart-2',
  approval: 'bg-status-warning/10 text-status-warning',
  message: 'bg-chart-3/10 text-chart-3',
};

interface NotificationDropdownProps {
  basePath: string;
}

export function NotificationDropdown({ basePath }: NotificationDropdownProps) {
  const { notifications, unreadCount } = useNotificationStore();
  const { projects } = useProjectStore();
  const navigate = useNavigate();
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setCurrentUserId(data.user.id);
    });
  }, []);

  // Subscribe to realtime updates
  useEffect(() => {
    const channelName = `notifications-updates-${crypto.randomUUID()}`;
    const channel = supabase.channel(channelName);

    channel.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'updates' }, (payload) => {
        const row = payload.new as any;
        const project = projects.find((p) => p.id === row.project_id);
        addNotification({ title: row.title || 'Nova atualização', description: project ? `em ${project.name}` : 'Nova atualização no projeto', projectId: row.project_id, type: 'update' });
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'documents' }, (payload) => {
        const row = payload.new as any;
        const project = projects.find((p) => p.id === row.project_id);
        addNotification({ title: `Documento: ${row.name || 'Novo arquivo'}`, description: project ? `em ${project.name}` : 'Novo documento adicionado', projectId: row.project_id, type: 'document' });
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'calls' }, (payload) => {
        const row = payload.new as any;
        const attendees: string[] = row.attendees || [];
        if (currentUserId && attendees.length > 0 && !attendees.includes(currentUserId)) return;
        const project = projects.find((p) => p.id === row.project_id);
        addNotification({ title: `Você foi adicionado à chamada: ${row.title || 'Nova chamada'}`, description: project ? `em ${project.name}` : 'Chamada agendada', projectId: row.project_id, type: 'call' });
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'costs' }, (payload) => {
        const row = payload.new as any;
        const project = projects.find((p) => p.id === row.project_id);
        addNotification({ title: row.description || 'Novo custo', description: project ? `em ${project.name}` : 'Custo registrado', projectId: row.project_id, type: 'cost' });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'checklist_items' }, (payload) => {
        const oldRow = payload.old as any;
        const newRow = payload.new as any;
        if (newRow.completed && !oldRow.completed) {
          const title = `Checklist: ${newRow.label || 'Item concluído'}`;
          const recent = getNotifications().find((n) => n.type === 'checklist' && n.title === title && Date.now() - new Date(n.createdAt).getTime() < 2000);
          if (recent) return;
          const stages = getStoreStages();
          const stage = stages.find((s) => s.id === newRow.stage_id);
          const project = stage ? projects.find((p) => p.id === stage.projectId) : undefined;
          addNotification({ title, description: stage ? `na etapa ${stage.name}` : 'Item de checklist concluído', projectId: project?.id, type: 'checklist' });
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'approvals' }, (payload) => {
        const row = payload.new as any;
        const project = projects.find((p) => p.id === row.project_id);
        addNotification({ title: `Nova aprovação: ${row.title || 'Solicitação'}`, description: project ? `em ${project.name}` : 'Aprovação solicitada', projectId: row.project_id, type: 'approval' });
        playNotificationSound();
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'approvals' }, (payload) => {
        const row = payload.new as any;
        const oldRow = payload.old as any;
        if (row.status !== oldRow.status && row.status !== 'pending') {
          const project = projects.find((p) => p.id === row.project_id);
          const statusLabel = row.status === 'approved' ? 'aprovada ✓' : 'rejeitada ✗';
          addNotification({ title: `Aprovação ${statusLabel}: ${row.title || ''}`, description: project ? `em ${project.name}` : '', projectId: row.project_id, type: 'approval' });
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        const row = payload.new as any;
        if (currentUserId && row.sender_id === currentUserId) return;
        addNotification({ title: 'Nova mensagem no chat', description: row.content ? row.content.substring(0, 60) : 'Mensagem recebida', type: 'message' });
        playNotificationSound();
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'projects' }, (payload) => {
        const oldRow = payload.old as any;
        const newRow = payload.new as any;
        if (oldRow.status && newRow.status && oldRow.status !== newRow.status) {
          const statusMap: Record<string, string> = { active: 'Ativo', cooling: 'Esfriando', risk: 'Em risco', lost: 'Perdido', completed: 'Concluído', paused: 'Pausado' };
          addNotification({ title: `Projeto: ${newRow.name || 'Projeto'}`, description: `Status alterado para ${statusMap[newRow.status] || newRow.status}`, projectId: newRow.id, type: 'stage' });
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [projects, currentUserId]);

  function handleClick(notif: typeof notifications[0]) {
    markAsRead(notif.id);
    if (notif.type === 'message') {
      navigate(`${basePath}/chat`);
      return;
    }
    if (notif.projectId) {
      const tabSuffix = notif.type === 'approval' ? '?tab=approvals' : '';
      navigate(`${basePath}/projects/${notif.projectId}${tabSuffix}`);
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-9 w-9">
          <Bell className="h-[18px] w-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground animate-in zoom-in-75">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 md:w-96 p-0" sideOffset={8}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h3 className="text-sm font-semibold text-foreground">Notificações</h3>
          {unreadCount > 0 && (
            <button onClick={markAllAsRead} className="text-xs text-primary hover:underline">
              Marcar todas como lidas
            </button>
          )}
        </div>
        <ScrollArea className="max-h-80">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 px-4">
              <Bell className="h-8 w-8 text-muted-foreground/30 mb-2" />
              <p className="text-sm text-muted-foreground text-center">Nenhuma notificação ainda</p>
              <p className="text-xs text-muted-foreground/70 text-center mt-1">Atualizações em tempo real aparecerão aqui</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {notifications.map((notif) => {
                const Icon = typeIcon[notif.type] || Bell;
                return (
                  <button
                    key={notif.id}
                    onClick={() => handleClick(notif)}
                    className={cn(
                      'w-full flex items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/40 active:bg-accent/60',
                      !notif.read && 'bg-primary/[0.03]'
                    )}
                  >
                    <div className={cn('h-8 w-8 rounded-md flex items-center justify-center shrink-0 mt-0.5', typeColor[notif.type])}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={cn('text-sm truncate', !notif.read ? 'font-semibold text-foreground' : 'text-foreground/80')}>
                          {notif.title}
                        </p>
                        {!notif.read && <span className="h-2 w-2 rounded-full bg-primary shrink-0 mt-1.5" />}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{notif.description}</p>
                      <p className="text-[10px] text-muted-foreground/70 mt-1 font-mono-data">
                        {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true, locale: ptBR })}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
