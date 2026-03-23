import { AlertTriangle, Clock, Calendar } from 'lucide-react';
import { differenceInDays, format, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getProjectStages, getStoreCosts } from '@/stores/projectStore';
import { getClient } from '@/stores/clientStore';
import { formatCurrency } from '@/lib/utils';
import { useProjectStore } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { Link, useNavigate } from 'react-router-dom';
import { FolderKanban } from 'lucide-react';

const InternalDashboard = () => {
  useChecklistStore();
  const navigate = useNavigate();
  const { projects, calls, costs } = useProjectStore();
  const upcomingCalls = calls.filter((c) => c.status === 'scheduled').slice(0, 3);
  const riskProjects = projects.filter((p) => p.status === 'risk');

  const today = new Date();
  const dayOfWeek = format(today, "EEEE, d 'de' MMMM", { locale: ptBR });

  if (projects.length === 0) {
    return (
      <div className="p-7 max-w-[1200px]">
        <EmptyState
          icon={FolderKanban}
          title="Nenhum projeto ainda"
          description="Comece criando seu primeiro projeto para visualizar o dashboard com KPIs, alertas e cronogramas."
          actionLabel="Criar primeiro projeto"
          onAction={() => navigate('/internal/projects')}
        />
      </div>
    );
  }

  const totalBudget = projects.reduce((s, p) => s + p.budget, 0);
  const totalSpent = projects.reduce((s, p) => s + p.spent, 0);
  const activeCount = projects.filter((p) => p.status === 'active').length;
  const pendingCosts = costs.filter((c) => c.status === 'pending');
  const pendingTotal = pendingCosts.reduce((s, c) => s + c.amount, 0);
  const hasPendingAlert = pendingCosts.length > 0;

  const activeProjects = projects.filter(p => p.status === 'active');
  const projectDeadlines = activeProjects.map(p => ({
    ...p,
    daysLeft: differenceInDays(new Date(p.deadline), today),
  })).sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 5);

  return (
    <div className="p-4 md:p-7 max-w-[1200px]">
      {/* Data contextual — sutil */}
      <p className="text-[12px] text-muted-foreground mb-5 capitalize">{dayOfWeek}</p>

      {/* KPIs — hierarquia com tensão */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {/* Orçamento vs Realizado — dominam */}
        <div className="panel p-4 col-span-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground mb-1">Orçamento</p>
          <p className="text-[22px] font-bold text-foreground tracking-tight font-mono-data">{formatCurrency(totalBudget)}</p>
        </div>
        <div className="panel p-4 col-span-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground mb-1">Realizado</p>
          <p className="text-[22px] font-bold text-foreground tracking-tight font-mono-data">{formatCurrency(totalSpent)}</p>
        </div>
        {/* Secundários — menor peso */}
        <div className="panel p-4 col-span-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground mb-1">Obras Ativas</p>
          <p className="text-[20px] font-semibold text-foreground tracking-tight">{activeCount}</p>
        </div>
        <Link to="/internal/costs" className={`panel p-4 col-span-1 hover:border-foreground/20 transition-colors ${hasPendingAlert ? 'border-destructive/40' : ''}`}>
          <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground mb-1">Custos Pendentes</p>
          <div className="flex items-baseline gap-2">
            <p className={`text-[20px] font-semibold tracking-tight ${hasPendingAlert ? 'text-destructive' : 'text-foreground'}`}>{pendingCosts.length}</p>
            {hasPendingAlert && (
              <span className="text-[12px] text-muted-foreground font-mono-data">{formatCurrency(pendingTotal)}</span>
            )}
          </div>
        </Link>
      </div>

      {/* Projetos + Prazos */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5 mb-5">
        {/* Lista de projetos */}
        <div className="panel overflow-hidden">
          <div className="px-5 py-3 border-b border-border">
            <h2 className="text-[14px] font-semibold text-foreground">Projetos Ativos</h2>
          </div>
          <div className="divide-y divide-border">
            {projects.slice(0, 5).map((project) => {
              const client = getClient(project.clientId);
              const progress = getProjectProgressWithChecklist(project.id);

              return (
                <Link
                  key={project.id}
                  to={`/internal/projects/${project.id}`}
                  className="flex items-center px-5 py-3 hover:bg-accent/40 transition-colors duration-100"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-foreground truncate">{project.name}</p>
                    <span className="text-[12px] text-muted-foreground">{client?.company}</span>
                  </div>
                  <div className="mx-3">
                    <StatusBadge status={project.status} />
                  </div>
                  <div className="w-20 hidden md:block">
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(progress, 2)}%`,
                          background: 'hsl(var(--navy))',
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-muted-foreground/60 mt-0.5 text-right">
                      {progress === 0 ? '—' : `${progress}%`}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Prazos */}
        <div className="panel overflow-hidden">
          <div className="px-5 py-3 border-b border-border flex items-center gap-2">
            <h2 className="text-[14px] font-semibold text-foreground">Prazos</h2>
            {projectDeadlines.some(p => p.daysLeft < 7) && (
              <AlertTriangle className="h-3.5 w-3.5 text-status-warning" />
            )}
          </div>
          <div className="divide-y divide-border">
            {projectDeadlines.map((p) => {
              const urgencyColor = p.daysLeft < 3 ? 'bg-destructive' : p.daysLeft < 7 ? 'bg-status-warning' : 'bg-status-info';
              const textColor = p.daysLeft < 3 ? 'text-destructive' : p.daysLeft < 7 ? 'text-status-warning' : 'text-muted-foreground';
              return (
                <Link key={p.id} to={`/internal/projects/${p.id}`} className="flex items-center gap-3 px-5 py-2.5 hover:bg-accent/40 transition-colors">
                  <div className={`w-[3px] h-7 rounded-full ${urgencyColor}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-foreground truncate">{p.name}</p>
                    <p className="text-[11px] font-mono-data text-muted-foreground">
                      {format(new Date(p.deadline), "dd MMM yyyy", { locale: ptBR })}
                    </p>
                  </div>
                  <p className={`text-[11px] font-semibold ${textColor} whitespace-nowrap`}>
                    {p.daysLeft < 0 ? `${Math.abs(p.daysLeft)}d atrasado` : `${p.daysLeft}d`}
                  </p>
                </Link>
              );
            })}
            {projectDeadlines.length === 0 && (
              <p className="px-5 py-4 text-[12px] text-muted-foreground">Nenhum prazo próximo</p>
            )}
          </div>
        </div>
      </div>

      {/* Alertas + Reuniões */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {riskProjects.length > 0 && (
          <div className="panel overflow-hidden">
            <div className="px-5 py-3 border-b border-border flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
              <h2 className="text-[14px] font-semibold text-foreground">Alertas</h2>
            </div>
            <div className="divide-y divide-border">
              {riskProjects.map((p) => (
                <Link
                  key={p.id}
                  to={`/internal/projects/${p.id}`}
                  className="flex items-center gap-3 px-5 py-2.5 hover:bg-accent/40 transition-colors"
                >
                  <div className="w-[3px] h-6 rounded-full bg-destructive" />
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-foreground truncate">{p.name}</p>
                    <p className="text-[12px] text-destructive">Prazo em risco</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="panel overflow-hidden">
          <div className="px-5 py-3 border-b border-border">
            <h2 className="text-[14px] font-semibold text-foreground">Reuniões</h2>
          </div>
          {upcomingCalls.length === 0 ? (
            <p className="px-5 py-4 text-[12px] text-muted-foreground">Nenhuma reunião agendada</p>
          ) : (
            <div className="divide-y divide-border">
              {upcomingCalls.map((call) => {
                const callIsToday = isToday(new Date(call.date));
                return (
                  <div key={call.id} className="flex items-center justify-between px-5 py-2.5">
                    <div className="min-w-0">
                      <p className={`text-[13px] font-semibold ${callIsToday ? 'text-foreground' : 'text-muted-foreground'}`}>{call.title}</p>
                      <p className="text-[11px] text-muted-foreground font-mono-data">
                        {callIsToday ? 'Hoje' : format(new Date(call.date), "dd MMM", { locale: ptBR })}
                      </p>
                    </div>
                    {callIsToday && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-status-warning">Hoje</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InternalDashboard;
