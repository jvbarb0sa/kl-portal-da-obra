import { calls, projects } from '@/data/mock';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Phone, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Client c1's calls
const clientProjectIds = projects.filter(p => p.clientId === 'c1').map(p => p.id);
const clientCalls = calls.filter(c => clientProjectIds.includes(c.projectId));

const ClientCalls = () => {
  const scheduled = clientCalls.filter(c => c.status === 'scheduled');
  const past = clientCalls.filter(c => c.status !== 'scheduled');

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Chamadas</h1>
          <p className="text-sm text-muted-foreground mt-1">Reuniões e acompanhamentos</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Solicitar Chamada
        </Button>
      </div>

      {/* Scheduled */}
      {scheduled.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Agendadas</h2>
          <div className="panel divide-y divide-border">
            {scheduled.map((call) => {
              const project = projects.find(p => p.id === call.projectId);
              return (
                <div key={call.id} className="flex items-center px-5 py-4 gap-4">
                  <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                    <Phone className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{call.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {project?.name} · {call.notes || 'Sem pauta definida'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono-data text-sm text-foreground">
                      {format(new Date(call.date), "dd MMM yyyy", { locale: ptBR })}
                    </p>
                    <p className="font-mono-data text-xs text-muted-foreground">
                      {format(new Date(call.date), "HH:mm")}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Past */}
      {past.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Histórico</h2>
          <div className="panel divide-y divide-border">
            {past.map((call) => {
              const project = projects.find(p => p.id === call.projectId);
              return (
                <div key={call.id} className="flex items-center px-5 py-4 gap-4 opacity-70">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{call.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{project?.name}</p>
                  </div>
                  <StatusBadge status={call.status} />
                  <div className="text-right">
                    <p className="font-mono-data text-sm text-muted-foreground">
                      {format(new Date(call.date), "dd/MM/yy")}
                    </p>
                    {call.duration && <p className="font-mono-data text-xs text-muted-foreground">{call.duration}min</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientCalls;
