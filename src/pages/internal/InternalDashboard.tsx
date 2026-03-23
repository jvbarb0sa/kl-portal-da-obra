import { TrendingUp, TrendingDown, Minus, AlertTriangle, Clock, CheckCircle2, Wallet, BarChart3, Building2, AlertCircle, FolderKanban, Calendar } from 'lucide-react';
import { differenceInDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getProjectStages, getStoreCosts } from '@/stores/projectStore';
import { getClient } from '@/stores/clientStore';
import { formatCurrency } from '@/lib/utils';
import { useProjectStore } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { Link, useNavigate } from 'react-router-dom';

const InternalDashboard = () => {
  useChecklistStore();
  const navigate = useNavigate();
  const { projects, calls, costs } = useProjectStore();
  const upcomingCalls = calls.filter((c) => c.status === 'scheduled').slice(0, 3);
  const riskProjects = projects.filter((p) => p.status === 'risk');

  const today = new Date();
  const dayOfWeek = format(today, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR });

  if (projects.length === 0) {
    return (
      <div className="p-7 max-w-[1200px]">
        <div className="mb-6">
          <h1 className="text-[22px] font-bold text-foreground" style={{ letterSpacing: '-0.3px' }}>Dashboard</h1>
          <p className="text-[13px] text-muted-foreground mt-1 capitalize">{dayOfWeek}</p>
        </div>
        <div className="border-b border-border mb-6" />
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

  const kpis = [
    {
      label: 'Orçamento Total',
      value: formatCurrency(projects.reduce((s, p) => s + p.budget, 0)),
      trend: 'up' as const,
      change: '+4.2%',
      icon: <Wallet className="h-[18px] w-[18px]" />,
      iconBg: 'bg-blue-50 text-blue-500',
    },
    {
      label: 'Realizado',
      value: formatCurrency(projects.reduce((s, p) => s + p.spent, 0)),
      trend: 'down' as const,
      change: '-2.1%',
      icon: <BarChart3 className="h-[18px] w-[18px]" />,
      iconBg: 'bg-emerald-50 text-emerald-500',
    },
    {
      label: 'Obras Ativas',
      value: String(projects.filter((p) => p.status === 'active').length),
      trend: 'stable' as const,
      change: '0',
      icon: <Building2 className="h-[18px] w-[18px]" />,
      iconBg: 'bg-amber-50 text-amber-500',
    },
    {
      label: 'Custos Pendentes',
      value: String(costs.filter((c) => c.status === 'pending').length),
      trend: 'up' as const,
      change: formatCurrency(costs.filter(c => c.status === 'pending').reduce((s, c) => s + c.amount, 0)),
      icon: <AlertCircle className="h-[18px] w-[18px]" />,
      iconBg: 'bg-red-50 text-red-500',
    },
  ];

  const trendColors = {
    up: 'text-emerald-600',
    down: 'text-red-500',
    stable: 'text-muted-foreground',
  };
  const trendIcons = {
    up: <TrendingUp className="h-3 w-3" />,
    down: <TrendingDown className="h-3 w-3" />,
    stable: <Minus className="h-3 w-3" />,
  };

  const activeProjects = projects.filter(p => p.status === 'active');

  // Deadlines
  const projectDeadlines = activeProjects.map(p => ({
    ...p,
    daysLeft: differenceInDays(new Date(p.deadline), today),
  })).sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 5);

  return (
    <div className="p-4 md:p-7 max-w-[1200px]">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-[22px] font-bold text-foreground" style={{ letterSpacing: '-0.3px' }}>Dashboard</h1>
        <p className="text-[13px] text-muted-foreground mt-1 capitalize">{dayOfWeek}</p>
      </div>
      <div className="border-b border-border mb-6" />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpis.map((kpi, i) => (
          <div
            key={kpi.label}
            className="panel p-5 flex items-start gap-4"
            style={{ animation: `fade-in 0.15s ease-out ${i * 0.06}s both` }}
          >
            <div className={`h-[38px] w-[38px] rounded-[10px] flex items-center justify-center shrink-0 ${kpi.iconBg}`}>
              {kpi.icon}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-muted-foreground mb-1">{kpi.label}</p>
              <p className="text-2xl font-bold text-foreground tracking-tight font-mono-data">{kpi.value}</p>
              <div className="mt-1.5 flex items-center gap-1">
                <span className={`inline-flex items-center gap-1 text-[12px] font-semibold ${trendColors[kpi.trend]}`}>
                  {trendIcons[kpi.trend]}
                  {kpi.change}
                </span>
                <span className="text-[11px] text-muted-foreground/60">vs. mês anterior</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Projects + Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-5 mb-5">
        {/* Projects List */}
        <div className="panel overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-foreground">Projetos Ativos</h2>
            <Link to="/internal/projects" className="text-[12px] text-muted-foreground hover:text-foreground transition-colors">Ver todos</Link>
          </div>
          <div className="divide-y divide-border">
            {projects.slice(0, 5).map((project) => {
              const client = getClient(project.clientId);
              const progress = getProjectProgressWithChecklist(project.id);
              const stages = getProjectStages(project.id);
              const currentStage = stages.find((s) => s.id === project.currentStageId);

              return (
                <Link
                  key={project.id}
                  to={`/internal/projects/${project.id}`}
                  className="flex items-center px-5 py-3 hover:bg-accent/40 transition-colors duration-100"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-semibold text-foreground truncate">{project.name}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-[12px] text-muted-foreground">{client?.company}</span>
                      <span className="text-[12px] text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })}
                      </span>
                    </div>
                  </div>
                  <div className="mx-3">
                    <StatusBadge status={project.status} />
                  </div>
                  <div className="w-24 hidden md:block">
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.max(progress, 2)}%`,
                          background: 'hsl(var(--navy))',
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-muted-foreground/60 mt-1 text-right">
                      {progress === 0 ? 'Aguardando início' : `${progress}% concluído`}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Deadlines */}
        <div className="panel overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border flex items-center gap-2">
            <h2 className="text-[15px] font-semibold text-foreground">Prazos Críticos</h2>
            {projectDeadlines.some(p => p.daysLeft < 7) && (
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            )}
          </div>
          <div className="divide-y divide-border">
            {projectDeadlines.map((p) => {
              const urgencyColor = p.daysLeft < 3 ? 'bg-red-500' : p.daysLeft < 7 ? 'bg-amber-500' : 'bg-blue-500';
              const textColor = p.daysLeft < 3 ? 'text-red-500' : p.daysLeft < 7 ? 'text-amber-500' : 'text-muted-foreground';
              return (
                <Link key={p.id} to={`/internal/projects/${p.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-accent/40 transition-colors">
                  <div className={`w-[3px] h-8 rounded-full ${urgencyColor}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-foreground truncate">{p.name}</p>
                    <p className="text-[12px] font-mono-data text-muted-foreground">
                      {format(new Date(p.deadline), "dd MMM yyyy", { locale: ptBR })}
                    </p>
                  </div>
                  <p className={`text-[11px] font-semibold ${textColor} whitespace-nowrap`}>
                    {p.daysLeft < 0 ? `${Math.abs(p.daysLeft)}d atrasado` : `${p.daysLeft}d restantes`}
                  </p>
                </Link>
              );
            })}
            {projectDeadlines.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10">
                <Calendar className="h-8 w-8 text-muted-foreground/30 mb-2" />
                <p className="text-[13px] text-muted-foreground">Nenhum prazo próximo</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom row: Activity + Meetings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Alerts */}
        {riskProjects.length > 0 && (
          <div className="panel overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <h2 className="text-[15px] font-semibold text-foreground">Alertas</h2>
            </div>
            <div className="divide-y divide-border">
              {riskProjects.map((p) => (
                <Link
                  key={p.id}
                  to={`/internal/projects/${p.id}`}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-accent/40 transition-colors"
                >
                  <div className="w-1.5 h-6 rounded-full bg-red-500" />
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-foreground truncate">{p.name}</p>
                    <p className="text-[12px] text-red-500">Prazo em risco</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Upcoming calls */}
        <div className="panel overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-[15px] font-semibold text-foreground">Próximas Reuniões</h2>
          </div>
          {upcomingCalls.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10">
              <Calendar className="h-8 w-8 text-muted-foreground/30 mb-2" />
              <p className="text-[13px] text-muted-foreground">Nenhuma reunião agendada</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {upcomingCalls.map((call) => (
                <div key={call.id} className="flex items-start gap-3 px-5 py-3">
                  <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="h-4 w-4 text-blue-500" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-foreground">{call.title}</p>
                    <p className="text-[12px] text-muted-foreground font-mono-data">
                      {format(new Date(call.date), "dd MMM yyyy", { locale: ptBR })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InternalDashboard;