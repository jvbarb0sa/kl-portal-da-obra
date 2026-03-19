import { TrendingUp, TrendingDown, Minus, AlertTriangle, Clock, CheckCircle2, Wallet, BarChart3, Building2, AlertCircle, FolderKanban, Plus, ChevronRight } from 'lucide-react';
import { differenceInDays } from 'date-fns';
import { getProjectStages, getStoreCosts } from '@/stores/projectStore';
import { getClient } from '@/stores/clientStore';
import { formatCurrency } from '@/lib/utils';
import { useProjectStore } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { Link, useNavigate } from 'react-router-dom';

const trendConfig = {
  up: { icon: <TrendingUp className="h-3.5 w-3.5" />, bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
  down: { icon: <TrendingDown className="h-3.5 w-3.5" />, bg: 'bg-red-500/10 text-red-600 dark:text-red-400' },
  stable: { icon: <Minus className="h-3.5 w-3.5" />, bg: 'bg-muted text-muted-foreground' },
};

const InternalDashboard = () => {
  useChecklistStore();
  const navigate = useNavigate();
  const { projects, calls, costs } = useProjectStore();
  const upcomingCalls = calls.filter((c) => c.status === 'scheduled').slice(0, 3);
  const riskProjects = projects.filter((p) => p.status === 'risk');

  if (projects.length === 0) {
    return (
      <div className="p-4 md:p-8">
        <div className="mb-6 md:mb-8">
          <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Visão geral das operações</p>
        </div>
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
      icon: <Wallet className="h-4 w-4" />,
      iconBg: 'bg-primary/10 text-primary',
    },
    {
      label: 'Realizado',
      value: formatCurrency(projects.reduce((s, p) => s + p.spent, 0)),
      trend: 'down' as const,
      change: '-2.1%',
      icon: <BarChart3 className="h-4 w-4" />,
      iconBg: 'bg-chart-2/10 text-chart-2',
    },
    {
      label: 'Obras Ativas',
      value: String(projects.filter((p) => p.status === 'active').length),
      trend: 'stable' as const,
      change: '0',
      icon: <Building2 className="h-4 w-4" />,
      iconBg: 'bg-status-active/10 text-status-active',
    },
    {
      label: 'Custos Pendentes',
      value: String(costs.filter((c) => c.status === 'pending').length),
      trend: 'up' as const,
      change: formatCurrency(costs.filter(c => c.status === 'pending').reduce((s, c) => s + c.amount, 0)),
      icon: <AlertCircle className="h-4 w-4" />,
      iconBg: 'bg-status-risk/10 text-status-risk',
    },
  ];

  const activeProjects = projects.filter(p => p.status === 'active');
  const nearestDeadline = activeProjects.length > 0
    ? activeProjects.reduce((nearest, p) => {
        const days = differenceInDays(new Date(p.deadline), new Date());
        return days < nearest.days ? { name: p.name, days } : nearest;
      }, { name: '', days: Infinity })
    : null;

  return (
    <div className="p-4 md:p-8">
      {/* Mobile Hero Summary */}
      <div className="md:hidden mb-6">
        <h1 className="font-display text-lg font-semibold text-foreground tracking-tight mb-4">Dashboard</h1>
        <div className="panel p-5 mb-4">
          <div className="flex items-end justify-between mb-4">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1">Obras Ativas</p>
              <p className="text-3xl font-display font-bold text-foreground tracking-tight">
                {activeProjects.length}
              </p>
            </div>
            {riskProjects.length > 0 && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-status-risk/10">
                <AlertTriangle className="h-3.5 w-3.5 text-status-risk" />
                <span className="text-xs font-semibold text-status-risk">{riskProjects.length} em risco</span>
              </div>
            )}
          </div>
          {nearestDeadline && nearestDeadline.days < Infinity && (
            <div className="flex items-center justify-between pt-3 border-t border-border">
              <p className="text-xs text-muted-foreground">Prazo mais próximo</p>
              <p className="text-xs font-semibold text-foreground">
                {nearestDeadline.name} — <span className={nearestDeadline.days < 30 ? 'text-status-risk' : ''}>{nearestDeadline.days}d</span>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Desktop heading */}
      <div className="hidden md:block mb-8">
        <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Visão geral das operações</p>
      </div>

      {/* KPIs — 2 cols on mobile */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
        {kpis.map((kpi, i) => (
          <div
            key={kpi.label}
            className="panel p-4 md:p-5 flex flex-col gap-3 md:gap-4"
            style={{ animation: `fade-in 0.15s ease-out ${i * 0.08}s both` }}
          >
            <div className="flex items-center gap-2 md:gap-3">
              <div className={`h-7 w-7 md:h-8 md:w-8 rounded-lg flex items-center justify-center shrink-0 ${kpi.iconBg}`}>
                {kpi.icon}
              </div>
              <p className="text-[10px] md:text-xs font-medium uppercase tracking-wider text-muted-foreground leading-tight">
                {kpi.label}
              </p>
            </div>
            <div>
              <span className="text-lg md:text-2xl font-display font-semibold text-foreground tracking-tight">{kpi.value}</span>
              <div className="mt-1.5 md:mt-2">
                <span className={`inline-flex items-center gap-1 text-[10px] md:text-xs font-medium px-1.5 md:px-2 py-0.5 rounded-full ${trendConfig[kpi.trend].bg}`}>
                  {trendConfig[kpi.trend].icon}
                  {kpi.change}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Projects */}
        <div className="lg:col-span-2 panel">
          <div className="px-4 md:px-5 py-3 md:py-4 border-b border-border flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Projetos
            </h2>
            <Link to="/internal/projects" className="text-xs text-primary hover:underline">Ver todos</Link>
          </div>
          <div className="divide-y divide-border">
            {projects.map((project) => {
              const client = getClient(project.clientId);
              const progress = getProjectProgressWithChecklist(project.id);
              const stages = getProjectStages(project.id);
              const currentStage = stages.find((s) => s.id === project.currentStageId);

              return (
                <Link
                  key={project.id}
                  to={`/internal/projects/${project.id}`}
                  className="flex items-center px-4 md:px-5 py-3.5 md:py-4 hover:bg-accent/40 active:bg-accent/60 transition-colors duration-150"
                >
                  <div className={`w-[3px] h-8 rounded-full mr-3 md:mr-4 bg-status-${project.status}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{project.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{client?.company}</p>
                  </div>
                  {/* Mobile: show progress only */}
                  <div className="flex items-center gap-2 md:hidden">
                    <StatusBadge status={project.status} />
                  </div>
                  {/* Desktop extras */}
                  <div className="mx-4 hidden md:block">
                    <StatusBadge status={project.status} />
                  </div>
                  <div className="w-28 mx-4 hidden md:block">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground">
                        {currentStage?.name || '—'}
                      </span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-status-${project.status} transition-all duration-500`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right w-32 hidden lg:block">
                    <p className="font-mono-data text-sm text-foreground">
                      {formatCurrency(project.budget)}
                    </p>
                    <p className="text-xs text-muted-foreground font-mono-data">{progress}%</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4 md:space-y-6">
          {/* Alerts */}
          {riskProjects.length > 0 && (
            <div className="panel p-4 md:p-5">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 md:mb-4 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-status-risk" />
                Alertas
              </h3>
              <div className="space-y-2.5 md:space-y-3">
                {riskProjects.map((p) => (
                  <Link
                    key={p.id}
                    to={`/internal/projects/${p.id}`}
                    className="flex items-center gap-3 p-3 rounded-md bg-status-risk/5 border border-status-risk/10 hover:bg-status-risk/10 active:bg-status-risk/15 transition-colors"
                  >
                    <div className="w-1.5 h-6 rounded-full bg-status-risk" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                      <p className="text-xs text-status-risk">Prazo em risco</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming calls */}
          <div className="panel p-4 md:p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 md:mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Próximas Reuniões
            </h3>
            {upcomingCalls.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">Nenhuma reunião agendada</p>
            ) : (
              <div className="space-y-3">
                {upcomingCalls.map((call) => (
                  <div key={call.id} className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{call.title}</p>
                      <p className="text-xs text-muted-foreground font-mono-data">
                        {new Date(call.date).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InternalDashboard;
