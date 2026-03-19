import { TrendingUp, TrendingDown, Minus, AlertTriangle, Clock } from 'lucide-react';
import { getProjectStages, costs } from '@/data/mock';
import { getClient } from '@/stores/clientStore';
import { formatCurrency } from '@/lib/utils';
import { useProjectStore } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { Link } from 'react-router-dom';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

function formatWeekday(dateStr: string) {
  const d = new Date(dateStr);
  const weekday = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
  const day = d.getDate();
  const month = d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
  return `${weekday}, ${day} ${month}`;
}

const InternalDashboard = () => {
  useChecklistStore();
  const { projects, calls } = useProjectStore();
  const upcomingCalls = calls.filter((c) => c.status === 'scheduled').slice(0, 4);
  const riskProjects = projects.filter((p) => p.status === 'risk');

  const totalBudget = projects.reduce((s, p) => s + p.budget, 0);
  const totalSpent = projects.reduce((s, p) => s + p.spent, 0);
  const activeCount = projects.filter((p) => p.status === 'active').length;
  const pendingCosts = costs.filter((c) => c.status === 'pending');
  const pendingTotal = pendingCosts.reduce((s, c) => s + c.amount, 0);

  const today = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="p-6 pt-8 lg:p-8 lg:pt-10 max-w-[1400px]">
      {/* Header */}
      <div className="flex items-end justify-between mb-10">
        <div>
          <h1 className="font-display text-2xl font-semibold text-foreground tracking-tight">
            {getGreeting()}, Karla
          </h1>
          <p className="text-sm text-muted-foreground mt-1 capitalize">{today}</p>
        </div>
        <span className="text-xs text-muted-foreground/60 font-mono-data hidden sm:block">
          Atualizado agora
        </span>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-border rounded-lg overflow-hidden mb-10">
        {/* Orçamento — destaque */}
        <div className="bg-card p-5 lg:p-6 col-span-2 lg:col-span-1">
          <p className="text-[13px] text-muted-foreground mb-3">Orçamento total</p>
          <p className="font-mono-data text-[22px] font-semibold text-foreground tabular-nums leading-none">
            {formatCurrency(totalBudget)}
          </p>
          <div className="flex items-center gap-1.5 mt-3 text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="h-3 w-3" />
            <span className="text-xs font-mono-data">+4.2%</span>
          </div>
        </div>

        {/* Realizado */}
        <div className="bg-card p-5 lg:p-6">
          <p className="text-[13px] text-muted-foreground mb-3">Realizado</p>
          <p className="font-mono-data text-[22px] font-semibold text-foreground tabular-nums leading-none">
            {formatCurrency(totalSpent)}
          </p>
          <div className="flex items-center gap-1.5 mt-3 text-red-500 dark:text-red-400">
            <TrendingDown className="h-3 w-3" />
            <span className="text-xs font-mono-data">-2.1%</span>
          </div>
        </div>

        {/* Obras ativas */}
        <div className="bg-card p-5 lg:p-6">
          <p className="text-[13px] text-muted-foreground mb-3">Obras ativas</p>
          <p className="font-mono-data text-[22px] font-semibold text-foreground tabular-nums leading-none">
            {activeCount}
          </p>
          <div className="flex items-center gap-1.5 mt-3 text-muted-foreground">
            <Minus className="h-3 w-3" />
            <span className="text-xs font-mono-data">sem variação</span>
          </div>
        </div>

        {/* Custos pendentes */}
        <div className="bg-card p-5 lg:p-6">
          <p className="text-[13px] text-muted-foreground mb-3">Custos pendentes</p>
          <p className="font-mono-data text-[22px] font-semibold text-foreground tabular-nums leading-none">
            {pendingCosts.length}
          </p>
          <div className="flex items-center gap-1.5 mt-3 text-status-risk">
            <TrendingUp className="h-3 w-3" />
            <span className="text-xs font-mono-data">{formatCurrency(pendingTotal)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Tabela de projetos */}
        <div className="lg:col-span-2">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-sm font-medium text-foreground">Obras em andamento</h2>
            <Link to="/internal/projects" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Ver todas →
            </Link>
          </div>
          <div className="panel overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Obra</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground hidden md:table-cell">Empresa</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground hidden lg:table-cell">Etapa</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground w-32">Progresso</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground">Orçamento</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => {
                  const client = getClient(project.clientId);
                  const progress = getProjectProgressWithChecklist(project.id);
                  const stages = getProjectStages(project.id);
                  const currentStage = stages.find((s) => s.id === project.currentStageId);

                  return (
                    <tr
                      key={project.id}
                      className="border-b border-border last:border-0 hover:bg-accent/40 transition-colors cursor-pointer group"
                      onClick={() => window.location.href = `/internal/projects/${project.id}`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <span className={`w-2 h-2 rounded-full shrink-0 bg-status-${project.status}`} />
                          <span className="font-medium text-foreground group-hover:text-primary transition-colors truncate">
                            {project.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-muted-foreground hidden md:table-cell">
                        {client?.company}
                      </td>
                      <td className="py-3.5 px-4 text-muted-foreground hidden lg:table-cell">
                        {currentStage?.name || '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full bg-status-${project.status}`}
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono-data text-muted-foreground tabular-nums w-8 text-right">
                            {progress}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="font-mono-data text-foreground tabular-nums">
                          {formatCurrency(project.budget)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Coluna direita */}
        <div className="space-y-8">
          {/* Alertas */}
          {riskProjects.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
                <AlertTriangle className="h-3.5 w-3.5 text-status-risk" />
                Alertas
              </h3>
              <div className="space-y-2">
                {riskProjects.map((p) => (
                  <Link
                    key={p.id}
                    to={`/internal/projects/${p.id}`}
                    className="block pl-3 border-l-2 border-status-risk py-2 hover:bg-accent/40 rounded-r-md transition-colors -ml-px"
                  >
                    <p className="text-sm font-medium text-foreground">{p.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Prazo em risco</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Próximas reuniões */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
              Próximas reuniões
            </h3>
            <div className="divide-y divide-border">
              {upcomingCalls.map((call) => (
                <div key={call.id} className="py-3 first:pt-0">
                  <p className="text-sm text-foreground">{call.title}</p>
                  <p className="text-xs text-muted-foreground font-mono-data mt-1">
                    {formatWeekday(call.date)}
                  </p>
                </div>
              ))}
              {upcomingCalls.length === 0 && (
                <p className="text-sm text-muted-foreground">Nenhuma reunião agendada</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InternalDashboard;
