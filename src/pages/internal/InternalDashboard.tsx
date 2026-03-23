import { useMemo } from 'react';
import { AlertTriangle, Clock, Calendar, ArrowRight, TrendingUp, Activity, Video } from 'lucide-react';
import { differenceInDays, format, isToday, parseISO, startOfMonth, eachMonthOfInterval, isBefore, isAfter } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getProjectStages, getStoreCosts } from '@/stores/projectStore';
import { getClient } from '@/stores/clientStore';
import { formatCurrency } from '@/lib/utils';
import { useProjectStore } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { getOperationalInsight, type InsightResult } from '@/components/OperationalInsight';
import { Link, useNavigate } from 'react-router-dom';
import { FolderKanban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

/* ── System Status Summary ── */
function SystemStatusBanner({ alerts }: { alerts: string[] }) {
  if (alerts.length === 0) {
    return (
      <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/5 border border-emerald-200/60 dark:border-emerald-500/15 px-5 py-3.5 mb-6 flex items-center gap-3">
        <div className="h-2 w-2 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
        <p className="text-[13px] font-medium text-emerald-700 dark:text-emerald-400">
          Sistema operacional — tudo dentro do planejado
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-amber-50 dark:bg-amber-500/5 border border-amber-200/60 dark:border-amber-500/15 px-5 py-3.5 mb-6">
      <div className="flex items-center gap-2 mb-2">
        <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
        <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-amber-700 dark:text-amber-400">
          Atenção necessária
        </p>
      </div>
      <div className="space-y-1">
        {alerts.map((alert, i) => (
          <p key={i} className="text-[12.5px] text-amber-800/80 dark:text-amber-300/80 pl-5">
            • {alert}
          </p>
        ))}
      </div>
    </div>
  );
}

/* ── Contextual KPI Card ── */
function KpiCard({
  label,
  value,
  context,
  contextTone = 'neutral',
  href,
  alert,
}: {
  label: string;
  value: string;
  context?: string;
  contextTone?: 'neutral' | 'warning' | 'positive';
  href?: string;
  alert?: boolean;
}) {
  const contextColor = {
    neutral: 'text-muted-foreground',
    warning: 'text-amber-600 dark:text-amber-400',
    positive: 'text-emerald-600 dark:text-emerald-400',
  }[contextTone];

  const content = (
    <div className={`panel p-5 transition-all duration-200 ${href ? 'hover:border-foreground/20 cursor-pointer' : ''} ${alert ? 'border-amber-300/60 dark:border-amber-500/20' : ''}`}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground/70 mb-2">{label}</p>
      <p className="text-[22px] font-bold text-foreground tracking-tight font-mono-data leading-none">{value}</p>
      {context && (
        <p className={`text-[11.5px] mt-2 font-medium ${contextColor}`}>
          {context}
        </p>
      )}
    </div>
  );

  return href ? <Link to={href}>{content}</Link> : content;
}

/* ── Rich Project Row ── */
function ProjectRow({ project }: { project: ReturnType<typeof useProjectStore>['projects'][0] }) {
  const client = getClient(project.clientId);
  const stages = getProjectStages(project.id);
  const progress = getProjectProgressWithChecklist(project.id);
  const insight = getOperationalInsight(stages, progress, project);
  const completedStages = stages.filter(s => s.status === 'completed').length;
  const currentStage = stages.find(s => s.status === 'in_progress');

  return (
    <Link
      to={`/internal/projects/${project.id}`}
      className="block px-5 py-4 hover:bg-accent/30 transition-colors duration-150"
    >
      {/* Top row: name + status */}
      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-bold text-foreground truncate leading-tight">{project.name}</p>
          <p className="text-[12px] text-muted-foreground/70 mt-0.5">{client?.company}</p>
        </div>
        <StatusBadge status={project.status} />
      </div>

      {/* Progress bar */}
      <div className="mb-2.5">
        <div className="flex items-center justify-between mb-1">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-muted-foreground/60">
            {stages.length === 0
              ? 'Nenhuma etapa definida'
              : `${completedStages} de ${stages.length} etapas concluídas`}
          </p>
          {progress > 0 && (
            <span className="text-[11px] font-bold font-mono-data text-foreground">{progress}%</span>
          )}
        </div>
        <div className="h-[5px] bg-foreground/[0.06] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${Math.max(progress, progress > 0 ? 3 : 0)}%`,
              background: progress === 100
                ? 'hsl(var(--status-success))'
                : 'hsl(var(--navy))',
            }}
          />
        </div>
      </div>

      {/* Insight + Next stage */}
      <div className="flex items-center justify-between gap-3">
        <p className={`text-[11.5px] font-medium ${
          insight.tone === 'warning' ? 'text-amber-600 dark:text-amber-400'
            : insight.tone === 'positive' ? 'text-emerald-600 dark:text-emerald-400'
            : 'text-muted-foreground'
        }`}>
          {insight.tone === 'warning' && '⚠ '}
          {insight.tone === 'positive' && '✓ '}
          {insight.text}
        </p>
        {currentStage && (
          <p className="text-[11px] text-muted-foreground/60 truncate shrink-0">
            Etapa: {currentStage.name}
          </p>
        )}
      </div>
    </Link>
  );
}

/* ── Deadline Row ── */
function DeadlineRow({ project, daysLeft }: { project: ReturnType<typeof useProjectStore>['projects'][0]; daysLeft: number }) {
  const isLate = daysLeft < 0;
  const isUrgent = daysLeft >= 0 && daysLeft < 7;
  const isSafe = daysLeft >= 7;

  const barColor = isLate ? 'bg-destructive' : isUrgent ? 'bg-amber-500' : 'bg-emerald-500';
  const badgeClass = isLate
    ? 'bg-red-50 text-red-600 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20'
    : isUrgent
    ? 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
    : 'text-muted-foreground';

  const label = isLate
    ? `${Math.abs(daysLeft)}d atrasado`
    : `${daysLeft}d`;

  const contextLabel = isLate
    ? 'Prazo ultrapassado'
    : isUrgent
    ? 'Prazo próximo'
    : 'Dentro do prazo';

  return (
    <Link
      to={`/internal/projects/${project.id}`}
      className="flex items-center gap-3 px-5 py-3 hover:bg-accent/30 transition-colors"
    >
      <div className={`w-[3px] h-8 rounded-full ${barColor}`} />
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-foreground truncate">{project.name}</p>
        <p className="text-[11px] text-muted-foreground/60">
          {format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })}
          <span className="mx-1.5">·</span>
          <span className={isLate ? 'text-destructive' : isUrgent ? 'text-amber-600 dark:text-amber-400' : ''}>
            {contextLabel}
          </span>
        </p>
      </div>
      <span className={`text-[11px] font-bold whitespace-nowrap ${
        isLate ? 'text-destructive' : isUrgent ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground'
      }`}>
        {label}
      </span>
    </Link>
  );
}

/* ── Financial Chart ── */
function FinancialChart({ costs, totalBudget, projects }: { costs: any[]; totalBudget: number; projects: any[] }) {
  const chartData = useMemo(() => {
    if (costs.length === 0) return [];

    // Sort costs by date
    const sorted = [...costs].sort((a, b) => a.date.localeCompare(b.date));

    // Find date range from earliest project start to latest deadline
    const allDates = [
      ...projects.map(p => p.startDate),
      ...projects.map(p => p.deadline),
      ...sorted.map(c => c.date),
    ].filter(Boolean).sort();

    if (allDates.length === 0) return [];

    const startDate = startOfMonth(parseISO(allDates[0]));
    const endDate = parseISO(allDates[allDates.length - 1]);
    const months = eachMonthOfInterval({ start: startDate, end: endDate });

    let cumulative = 0;
    return months.map((month) => {
      const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0);
      // Add costs that fall within or before this month
      const monthCosts = sorted.filter(c => {
        const costDate = parseISO(c.date);
        return !isAfter(costDate, monthEnd) && !isBefore(costDate, month);
      });
      cumulative += monthCosts.reduce((s: number, c: any) => s + c.amount, 0);

      return {
        month: format(month, 'MMM yy', { locale: ptBR }),
        realizado: cumulative,
        orcamento: totalBudget,
      };
    });
  }, [costs, totalBudget, projects]);

  if (chartData.length < 2) return null;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-card border border-border rounded-lg shadow-lg px-4 py-3">
        <p className="text-[11px] font-semibold text-foreground mb-1.5 capitalize">{label}</p>
        {payload.map((entry: any) => (
          <p key={entry.name} className="text-[11px] text-muted-foreground">
            <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ background: entry.color }} />
            {entry.name === 'realizado' ? 'Realizado' : 'Orçamento'}: {formatCurrency(entry.value)}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="panel overflow-hidden mb-7">
      <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <TrendingUp className="h-3.5 w-3.5 text-foreground/40" />
          <h2 className="text-[14px] font-bold text-foreground">Evolução Financeira</h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[hsl(var(--navy))]" />
            <span className="text-[10px] text-muted-foreground/70 font-medium">Realizado</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-[1.5px] bg-muted-foreground/30" />
            <span className="text-[10px] text-muted-foreground/70 font-medium">Orçamento</span>
          </div>
        </div>
      </div>
      <div className="px-2 pt-4 pb-2">
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="fillRealizado" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--navy))" stopOpacity={0.15} />
                <stop offset="100%" stopColor="hsl(var(--navy))" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.5} vertical={false} />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))', opacity: 0.6 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))', opacity: 0.6 }}
              tickFormatter={(v) => v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)}
              width={50}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={totalBudget}
              stroke="hsl(var(--muted-foreground))"
              strokeDasharray="6 4"
              strokeOpacity={0.3}
              strokeWidth={1.5}
            />
            <Area
              type="monotone"
              dataKey="realizado"
              stroke="hsl(var(--navy))"
              strokeWidth={2}
              fill="url(#fillRealizado)"
              dot={false}
              activeDot={{ r: 4, stroke: 'hsl(var(--navy))', strokeWidth: 2, fill: 'hsl(var(--card))' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* ██  DASHBOARD                               ██ */
/* ══════════════════════════════════════════════ */

const InternalDashboard = () => {
  useChecklistStore();
  const navigate = useNavigate();
  const { projects, calls, costs } = useProjectStore();
  const upcomingCalls = calls.filter((c) => c.status === 'scheduled').slice(0, 3);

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
  const activeProjects = projects.filter(p => p.status === 'active');
  const activeCount = activeProjects.length;
  const pendingCosts = costs.filter((c) => c.status === 'pending');
  const pendingTotal = pendingCosts.reduce((s, c) => s + c.amount, 0);
  const riskProjects = projects.filter((p) => p.status === 'risk');

  const projectDeadlines = activeProjects.map(p => ({
    ...p,
    daysLeft: differenceInDays(new Date(p.deadline), today),
  })).sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 5);

  // ── System alerts ──
  const systemAlerts: string[] = [];
  if (totalSpent === 0 && totalBudget > 0) systemAlerts.push('Nenhum faturamento registrado');
  if (riskProjects.length > 0) systemAlerts.push(`${riskProjects.length} ${riskProjects.length === 1 ? 'obra' : 'obras'} com atenção necessária`);
  const lateProjects = projectDeadlines.filter(p => p.daysLeft < 0);
  if (lateProjects.length > 0) systemAlerts.push(`${lateProjects.length} ${lateProjects.length === 1 ? 'prazo ultrapassado' : 'prazos ultrapassados'}`);
  if (pendingCosts.length > 0) systemAlerts.push(`${pendingCosts.length} ${pendingCosts.length === 1 ? 'custo pendente' : 'custos pendentes'} (${formatCurrency(pendingTotal)})`);

  // Check if all projects have 0 progress
  const allZeroProgress = projects.every(p => getProjectProgressWithChecklist(p.id) === 0);
  if (allZeroProgress && projects.length > 0) systemAlerts.push('Nenhuma atividade iniciada em obras ativas');

  // ── KPI context messages ──
  const budgetContext = totalSpent === 0
    ? 'Sem faturamento registrado'
    : totalSpent > totalBudget
    ? `Excedido em ${formatCurrency(totalSpent - totalBudget)}`
    : `${Math.round((totalSpent / totalBudget) * 100)}% utilizado`;

  const budgetTone: 'neutral' | 'warning' | 'positive' = totalSpent === 0
    ? 'neutral'
    : totalSpent > totalBudget
    ? 'warning'
    : 'positive';

  const spentContext = totalSpent === 0
    ? 'Nenhum custo registrado'
    : `De ${formatCurrency(totalBudget)} orçado`;

  const pendingContext = pendingCosts.length === 0
    ? 'Tudo aprovado'
    : `${formatCurrency(pendingTotal)} a aprovar`;

  return (
    <div className="p-4 md:p-7 max-w-[1200px]">
      {/* Date */}
      <p className="text-[12px] text-muted-foreground/70 mb-4 capitalize">{dayOfWeek}</p>

      {/* System Status Banner */}
      <SystemStatusBanner alerts={systemAlerts} />

      {/* KPIs — contextual */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-7">
        <KpiCard
          label="Orçamento Total"
          value={formatCurrency(totalBudget)}
          context={budgetContext}
          contextTone={budgetTone}
        />
        <KpiCard
          label="Realizado"
          value={formatCurrency(totalSpent)}
          context={spentContext}
          contextTone={totalSpent === 0 ? 'neutral' : 'positive'}
        />
        <KpiCard
          label="Obras Ativas"
          value={String(activeCount)}
          context={activeCount === 0 ? 'Nenhuma obra em execução' : `${projects.length} total no sistema`}
          contextTone={activeCount === 0 ? 'neutral' : 'positive'}
        />
        <KpiCard
          label="Custos Pendentes"
          value={String(pendingCosts.length)}
          context={pendingContext}
          contextTone={pendingCosts.length > 0 ? 'warning' : 'positive'}
          href="/internal/costs"
          alert={pendingCosts.length > 0}
        />
      </div>

      {/* Financial Evolution Chart */}
      {costs.length > 0 && (
        <FinancialChart costs={costs} totalBudget={totalBudget} projects={projects} />
      )}

      {/* Projects + Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5 mb-5">
        {/* Rich project list */}
        <div className="panel overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Activity className="h-3.5 w-3.5 text-foreground/40" />
              <h2 className="text-[14px] font-bold text-foreground">Projetos Ativos</h2>
            </div>
            <Link
              to="/internal/projects"
              className="text-[11px] font-semibold text-muted-foreground/60 hover:text-foreground transition-colors flex items-center gap-1 group"
            >
              Ver todos
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="divide-y divide-border/60">
            {projects.slice(0, 5).map((project) => (
              <ProjectRow key={project.id} project={project} />
            ))}
          </div>
        </div>

        {/* Deadlines with urgency */}
        <div className="panel overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border flex items-center gap-2.5">
            <Clock className="h-3.5 w-3.5 text-foreground/40" />
            <h2 className="text-[14px] font-bold text-foreground">Prazos</h2>
            {projectDeadlines.some(p => p.daysLeft < 7) && (
              <div className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
            )}
          </div>
          <div className="divide-y divide-border/60">
            {projectDeadlines.map((p) => (
              <DeadlineRow key={p.id} project={p} daysLeft={p.daysLeft} />
            ))}
            {projectDeadlines.length === 0 && (
              <p className="px-5 py-5 text-[12px] text-muted-foreground/60">Nenhum prazo ativo</p>
            )}
          </div>
        </div>
      </div>

      {/* Alerts + Meetings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {riskProjects.length > 0 && (
          <div className="panel overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border flex items-center gap-2.5">
              <AlertTriangle className="h-3.5 w-3.5 text-destructive/70" />
              <h2 className="text-[14px] font-bold text-foreground">Alertas</h2>
              <span className="text-[10px] font-bold text-destructive bg-red-50 dark:bg-red-500/10 px-2 py-0.5 rounded-md">
                {riskProjects.length}
              </span>
            </div>
            <div className="divide-y divide-border/60">
              {riskProjects.map((p) => (
                <Link
                  key={p.id}
                  to={`/internal/projects/${p.id}`}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-accent/30 transition-colors"
                >
                  <div className="w-[3px] h-7 rounded-full bg-destructive" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-foreground truncate">{p.name}</p>
                    <p className="text-[11.5px] text-destructive/80">Requer atenção imediata</p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/40" />
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="panel overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border flex items-center gap-2.5">
            <Video className="h-3.5 w-3.5 text-foreground/40" />
            <h2 className="text-[14px] font-bold text-foreground">Reuniões</h2>
          </div>
          {upcomingCalls.length === 0 ? (
            <div className="px-5 py-6 text-center">
              <p className="text-[12.5px] text-muted-foreground/60 mb-3">Nenhuma reunião agendada</p>
              <Button
                variant="outline"
                size="sm"
                className="text-[12px] h-8"
                onClick={() => navigate('/internal/projects')}
              >
                <Calendar className="h-3.5 w-3.5 mr-1.5" />
                Agendar reunião
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border/60">
              {upcomingCalls.map((call) => {
                const callIsToday = isToday(new Date(call.date));
                return (
                  <div key={call.id} className="flex items-center justify-between px-5 py-3">
                    <div className="min-w-0">
                      <p className={`text-[13px] font-semibold ${callIsToday ? 'text-foreground' : 'text-muted-foreground'}`}>{call.title}</p>
                      <p className="text-[11px] text-muted-foreground/60 font-mono-data">
                        {callIsToday ? 'Hoje' : format(new Date(call.date), "dd MMM", { locale: ptBR })}
                      </p>
                    </div>
                    {callIsToday && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-md">
                        Hoje
                      </span>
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
