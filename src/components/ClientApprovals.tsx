import { useState } from 'react';
import { useApprovals, useRespondApproval, type Approval } from '@/hooks/useApprovals';
import { getProjectStages } from '@/stores/projectStore';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, Clock, ShieldCheck, XCircle } from '@phosphor-icons/react';

interface ClientApprovalsProps {
  projectId: string;
}

const statusConfig = {
  pending: { label: 'Aguardando sua decisão', icon: Clock, className: 'text-status-warning bg-status-warning/10' },
  approved: { label: 'Aprovado', icon: CheckCircle, className: 'text-status-success bg-status-success/10' },
  rejected: { label: 'Rejeitado', icon: XCircle, className: 'text-destructive bg-destructive/10' },
};

export function ClientApprovals({ projectId }: ClientApprovalsProps) {
  const { data: approvals, isLoading } = useApprovals(projectId);
  const respondMutation = useRespondApproval();
  const stages = getProjectStages(projectId);
  const { toast } = useToast();

  const [respondingTo, setRespondingTo] = useState<Approval | null>(null);
  const [responseNote, setResponseNote] = useState('');
  const [responseAction, setResponseAction] = useState<'approved' | 'rejected'>('approved');
  const [justResolved, setJustResolved] = useState<string | null>(null);

  const pending = approvals?.filter(a => a.status === 'pending') || [];
  const resolved = approvals?.filter(a => a.status !== 'pending') || [];

  function handleRespond() {
    if (!respondingTo) return;
    const id = respondingTo.id;
    const action = responseAction;
    respondMutation.mutate({
      approvalId: id,
      projectId,
      status: action,
      responseNote: responseNote.trim() || undefined,
    });

    // Visual feedback
    setJustResolved(id);
    toast({
      title: action === 'approved' ? '✓ Aprovação confirmada' : '✗ Aprovação rejeitada',
      description: respondingTo.title,
    });
    setTimeout(() => setJustResolved(null), 2000);

    setRespondingTo(null);
    setResponseNote('');
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!approvals || approvals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <ShieldCheck className="h-6 w-6 text-muted-foreground" />
        </div>
        <p className="text-sm font-medium text-foreground mb-1">Nenhuma aprovação pendente</p>
        <p className="text-xs text-muted-foreground">Quando a equipe solicitar sua aprovação, ela aparecerá aqui.</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {pending.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-status-warning">
              {pending.length} pendente{pending.length !== 1 ? 's' : ''}
            </p>
            {pending.map(a => {
              const stageName = a.stageId ? stages.find(s => s.id === a.stageId)?.name : null;
              const isJustResolved = justResolved === a.id;
              return (
                <div
                  key={a.id}
                  className={cn(
                    'panel p-4 border-l-4 border-l-status-warning transition-all duration-500',
                    isJustResolved && 'opacity-40 scale-[0.98]'
                  )}
                >
                  {isJustResolved ? (
                    <div className="flex items-center justify-center py-4 gap-2">
                      <CheckCircle className="h-5 w-5 text-status-success" />
                      <span className="text-sm font-medium text-status-success">Resposta registrada</span>
                    </div>
                  ) : (
                    <>
                      <p className="text-[14px] font-semibold text-foreground mb-1">{a.title}</p>
                      {a.description && <p className="text-xs text-muted-foreground mb-3">{a.description}</p>}
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground mb-3">
                        {stageName && <span>{stageName} ·</span>}
                        <span>{format(new Date(a.createdAt), "dd MMM yyyy 'às' HH:mm", { locale: ptBR })}</span>
                      </div>
                      {a.photoUrls.length > 0 && (
                        <div className="flex gap-2 mb-3">
                          {a.photoUrls.map((url, i) => (
                            <img key={i} src={url} alt="" className="h-16 w-16 rounded-md object-cover" />
                          ))}
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => { setRespondingTo(a); setResponseAction('approved'); }} className="gap-1.5">
                          <CheckCircle className="h-3.5 w-3.5" /> Aprovar
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => { setRespondingTo(a); setResponseAction('rejected'); }} className="gap-1.5 text-destructive hover:text-destructive">
                          <XCircle className="h-3.5 w-3.5" /> Rejeitar
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {resolved.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mt-4">Histórico</p>
            {resolved.map(a => {
              const config = statusConfig[a.status];
              const Icon = config.icon;
              const stageName = a.stageId ? stages.find(s => s.id === a.stageId)?.name : null;
              return (
                <div key={a.id} className="panel p-4 opacity-80">
                  <div className="flex items-start gap-3">
                    <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center shrink-0', config.className)}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-foreground">{a.title}</p>
                      <div className="flex items-center gap-1 mt-0.5 text-[11px] text-muted-foreground">
                        <span className={cn('font-medium', config.className.split(' ')[0])}>{config.label}</span>
                        {a.respondedAt && <span>· {format(new Date(a.respondedAt), "dd MMM", { locale: ptBR })}</span>}
                        {stageName && <span>· {stageName}</span>}
                      </div>
                      {a.responseNote && (
                        <p className="text-xs text-foreground mt-2 p-2 bg-muted/50 rounded-md">"{a.responseNote}"</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Response dialog */}
      <Dialog open={!!respondingTo} onOpenChange={(o) => { if (!o) setRespondingTo(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {responseAction === 'approved' ? 'Confirmar Aprovação' : 'Confirmar Rejeição'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-foreground">{respondingTo?.title}</p>
            {respondingTo?.description && (
              <p className="text-xs text-muted-foreground">{respondingTo.description}</p>
            )}
            <div className="space-y-2">
              <p className="text-xs font-medium text-foreground">Comentário (opcional)</p>
              <Textarea
                value={responseNote}
                onChange={e => setResponseNote(e.target.value)}
                placeholder={responseAction === 'approved' ? 'Pode seguir conforme proposto...' : 'Motivo da rejeição...'}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRespondingTo(null)}>Cancelar</Button>
            <Button
              onClick={handleRespond}
              disabled={respondMutation.isPending}
              variant={responseAction === 'rejected' ? 'destructive' : 'default'}
            >
              {responseAction === 'approved' ? 'Confirmar Aprovação' : 'Confirmar Rejeição'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
