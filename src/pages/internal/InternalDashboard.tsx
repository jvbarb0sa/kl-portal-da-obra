import { differenceInDays, format, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getProjectStages, getProjectSpent } from '@/stores/projectStore';
import { formatCurrency } from '@/lib/utils';
import { useProjectStore } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { EmptyState } from '@/components/EmptyState';
import { Link, useNavigate } from 'react-router-dom';
import { FolderKanban, Activity, Clock, AlertTriangle, ArrowRight, Video, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { lazy, Suspense } from 'react';

import { InternalDashboardHero } from '@/components/dashboard/InternalDashboardHero';
import { InternalActivityFeed } from '@/components/dashboard/InternalActivityFeed';
import { SystemAlertPanel } from '@/components/dashboard/SystemAlertPanel';
import { SmartKpiCard } from '@/components/dashboard/SmartKpiCard';
import { NextActionBlock } from '@/components/dashboard/NextActionBlock';
import { ProjectDecisionCard } from '@/components/dashboard/ProjectDecisionCard';
import { DeadlineRow } from '@/components/dashboard/DeadlineRow';

const FinancialChart = lazy(() => import('@/components/dashboard/FinancialChart').then(m => ({ default: m.FinancialChart })));

/* ── Determine the single most important next action ── */
function getGlobalNextAction(
  projects: ReturnType<typeof useProjectStore>['projects'],
  costs: ReturnType<typeof useProjectStore>['costs'],
  calls: ReturnType<typeof useProjectStore>['calls'],
) {
  const activeProjects = projects.filter(p => p.status === 'active');
  const riskProjects = projects.filter(p => p.status === 'risk');

  // Risk projects take priority
  if (riskProjects.length > 0) {
    return {
      label: `Resolver situação: ${riskProjects[0].name}`,
      description: 'Obra em risco requer atenção imediata',
      href: `/internal/projects/${riskProjects[0].id}`,
    };
  }

  // Projects without stages
  const noStages = activeProjects.find(p => getProjectStages(p.id).length === 0);
  if (noStages) {
    return {
      label: `Definir etapas: ${noStages.name}`,
      description: 'Projeto ativo sem cronograma definido',
      href: `/internal/projects/${noStages.id}`,
    };
  }

  // Projects with 0 progress
  const noProgress = activeProjects.find(p => getProjectProgressWithChecklist(p.id) === 0);
  if (noProgress) {
    return {
      label: `Iniciar atividades: ${noProgress.name}`,
      description: 'Obra ativa sem progresso registrado',
      href: `/internal/projects/${noProgress.id}`,
    };
  }

  // Pending costs
  const pendingCosts = costs.filter(c => c.status === 'pending');
  if (pendingCosts.length > 0) {
    return {
      label: `Aprovar ${pendingCosts.length} custos pendentes`,
      description: `${formatCurrency(pendingCosts.reduce((s, c) => s + c.amount, 0))} aguardando aprovação`,
      href: '/internal/costs',
    };
  }

  // Overdue projects
  const today = new Date();
  const overdue = activeProjects.find(p => differenceInDays(new Date(p.deadline), today) < 0);
  if (overdue) {
    return {
      label: `Revisar prazo: ${overdue.name}`,
      description: 'Prazo ultrapassado, necessita replanejar',
      href: `/internal/projects/${overdue.id}`,
    };
  }

  // No meetings scheduled
  const scheduledCalls = calls.filter(c => c.status === 'scheduled');
  if (scheduledCalls.length === 0 && activeProjects.length > 0) {
    return {
      label: 'Agendar reunião de acompanhamento',
      description: 'Nenhuma reunião agendada, mantenha a comunicação ativa',
      href: '/internal/projects',
    };
  }

  // Default
  return {
    label: 'Revisar projetos ativos',
    description: 'Tudo dentro do planejado, acompanhe o progresso',
    href: '/internal/projects',
  };
}

const InternalDashboard = () => {
  useChecklistStore();
  const navigate = useNavigate();
  const { projects, calls, costs } = useProjectStore();

  const today = new Date();
  const dayOfWeek = format(today, "EEEE, d 'de' MMMM", { locale: ptBR });

  if (projects.length === 0) {
    return (
      <div className="p-7">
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
  const totalSpent = projects.reduce((s, p) => s + getProjectSpent(p.id), 0);
  const activeProjects = projects.filter(p => p.status === 'active');
  const activeCount = activeProjects.length;
  const pendingCosts = costs.filter(c => c.status === 'pending');
  const pendingTotal = pendingCosts.reduce((s, c) => s + c.amount, 0);
  const riskProjects = projects.filter(p => p.status === 'risk');
  const upcomingCalls = calls.filter(c => c.status === 'scheduled').slice(0, 3);
  const { updates } = useProjectStore();

  const projectDeadlines = activeProjects
    .map(p => ({ ...p, daysLeft: differenceInDays(new Date(p.deadline), today) }))
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 5);

  const lateProjects = projectDeadlines.filter(p => p.daysLeft < 0);
  const allZeroProgress = projects.every(p => getProjectProgressWithChecklist(p.id) === 0);

  // New KPIs
  const avgProgress = activeCount > 0
    ? activeProjects.reduce((s, p) => s + getProjectProgressWithChecklist(p.id), 0) / activeCount
    : 0;
  const delayIndex = activeCount > 0 ? lateProjects.length : 0;

  // ── Smart Alerts ──
  const systemAlerts: { message: string; context: string; action?: string; href?: string }[] = [];

  if (totalSpent === 0 && totalBudget > 0) {
    systemAlerts.push({
      message: 'Nenhum faturamento registrado',
      context: 'Operação financeira não iniciada, registre o primeiro custo',
      action: 'Registrar',
      href: '/internal/costs',
    });
  }
  if (riskProjects.length > 0) {
    systemAlerts.push({
      message: `${riskProjects.length} ${riskProjects.length === 1 ? 'obra em risco' : 'obras em risco'}`,
      context: 'Requer análise e tomada de decisão imediata',
      action: 'Ver obras',
      href: '/internal/projects',
    });
  }
  if (lateProjects.length > 0) {
    systemAlerts.push({
      message: `${lateProjects.length} ${lateProjects.length === 1 ? 'prazo ultrapassado' : 'prazos ultrapassados'}`,
      context: 'Cronograma comprometido, replanejar ou notificar cliente',
    });
  }
  if (pendingCosts.length > 0) {
    systemAlerts.push({
      message: `${pendingCosts.length} custos pendentes (${formatCurrency(pendingTotal)})`,
      context: 'Custos aguardando aprovação podem atrasar fornecedores',
      action: 'Aprovar',
      href: '/internal/costs',
    });
  }
  if (allZeroProgress && projects.length > 0) {
    systemAlerts.push({
      message: 'Nenhuma atividade iniciada',
      context: 'Obras ativas sem progresso, verifique cronograma e equipe',
      action: 'Ver projetos',
      href: '/internal/projects',
    });
  }

  // ── Smart KPI interpretations ──
  const budgetInterpretation = totalSpent === 0
    ? 'Sem faturamento, operação financeira não iniciada'
    : totalSpent > totalBudget
      ? `Excedido em ${formatCurrency(totalSpent - totalBudget)}, revisar custos`
      : `${Math.round((totalSpent / totalBudget) * 100)}% utilizado do orçamento total`;

  const budgetTone: 'neutral' | 'warning' | 'positive' = totalSpent === 0
    ? 'neutral'
    : totalSpent > totalBudget ? 'warning' : 'positive';

  const spentInterpretation = totalSpent === 0
    ? 'Nenhum custo registrado, projeto ainda não movimentou'
    : `De ${formatCurrency(totalBudget)} orçado`;

  const pendingInterpretation = pendingCosts.length === 0
    ? 'Tudo aprovado, nenhum gargalo financeiro'
    : `${formatCurrency(pendingTotal)} aguardando aprovação`;

  const nextAction = getGlobalNextAction(projects, costs, calls);

  return (
    <div className="p-4 md:p-7 space-y-5">
      <InternalDashboardHero
        pendingApprovalsCount={pendingCosts.length}
        riskProjectsCount={riskProjects.length}
        activeProjectsCount={activeCount}
        avgProgress={avgProgress}
      />

      {/* Command Strip: alerts + next action unified */}
      <SystemAlertPanel alerts={systemAlerts} nextAction={nextAction} />

      {/* Smart KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-7">
        <SmartKpiCard
          label="Orçamento Total"
          value={formatCurrency(totalBudget)}
          interpretation={budgetInterpretation}
          interpretationTone={budgetTone}
        />
        <SmartKpiCard
          label="Realizado"
          value={formatCurrency(totalSpent)}
          interpretation={spentInterpretation}
          interpretationTone={totalSpent === 0 ? 'neutral' : 'positive'}
        />
        <SmartKpiCard
          label="Obras Ativas"
          value={String(activeCount)}
          interpretation={activeCount === 0 ? 'Nenhuma obra em execução' : `${projects.length} total no sistema`}
          interpretationTone={activeCount === 0 ? 'neutral' : 'positive'}
        />
        <SmartKpiCard
          label="Custos Pendentes"
          value={String(pendingCosts.length)}
          interpretation={pendingInterpretation}
          interpretationTone={pendingCosts.length > 0 ? 'warning' : 'positive'}
          href="/internal/costs"
          alert={pendingCosts.length > 0}
        />
        <SmartKpiCard
          label="Progresso Médio"
          value={`${Math.round(avgProgress)}%`}
          interpretation={avgProgress === 0 ? 'Nenhuma obra iniciada' : avgProgress > 60 ? 'Bom ritmo de execução' : 'Atenção, obras com baixo avanço'}
          interpretationTone={avgProgress === 0 ? 'neutral' : avgProgress > 60 ? 'positive' : 'warning'}
        />
        <SmartKpiCard
          label="Índice de Atraso"
          value={String(delayIndex)}
          interpretation={delayIndex === 0 ? 'Todos os prazos em dia' : `${delayIndex} ${delayIndex === 1 ? 'projeto atrasado' : 'projetos atrasados'}`}
          interpretationTone={delayIndex > 0 ? 'warning' : 'positive'}
        />
      </div>

      {/* Financial Chart */}
      {costs.length > 0 && (
        <Suspense fallback={<div className="h-[300px] rounded-lg bg-muted/30 animate-pulse" />}>
          <FinancialChart costs={costs} totalBudget={totalBudget} projects={projects} />
        </Suspense>
      )}

      {/* Projects + Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5 mb-5">
        {/* Project Decision Panel */}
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
              <ProjectDecisionCard key={project.id} project={project} />
            ))}
          </div>
        </div>

        {/* Deadlines */}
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
              <p className="text-[12.5px] text-muted-foreground/60 mb-1">Nenhuma reunião agendada</p>
              <p className="text-[11px] text-muted-foreground/40 mb-3">Mantenha o alinhamento com a equipe e clientes</p>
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
