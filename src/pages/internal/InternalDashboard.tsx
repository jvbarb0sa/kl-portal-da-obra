import { differenceInDays, format, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { lazy, Suspense, useMemo, useState } from 'react';
import { getProjectStages, getProjectSpent } from '@/stores/projectStore';
import { formatCurrency } from '@/lib/utils';
import { useProjectStore } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { getTeamMembers } from '@/stores/teamStore';
import { getClient } from '@/stores/clientStore';
import { getOperationalInsight } from '@/components/OperationalInsight';
import { EmptyState } from '@/components/EmptyState';
import { ProgressRing } from '@/components/dashboard/ProgressRing';
import { RadialGauge } from '@/components/dashboard/RadialGauge';
import { StageMiniBars } from '@/components/dashboard/StageMiniBars';
import { DeadlineHeatmap } from '@/components/dashboard/DeadlineHeatmap';
import type { DecisionItem } from '@/components/dashboard/PendingDecisions';
import { MiniGantt } from '@/components/dashboard/MiniGantt';
import { InternalCommandCenter } from '@/components/internal/InternalCommandCenter';
import {
  ActionList,
  MetricTile,
  OperationalSurface,
  SectionBar,
  type ActionListItem,
} from '@/components/operational/OperationalPrimitives';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/components/AuthProvider';
import { usePresence } from '@/hooks/usePresence';
import { usePendingApprovalsCount } from '@/hooks/usePendingApprovalsCount';
import { relativeTime } from '@/lib/relativeTime';
import type { Project, Stage } from '@/types';
import { Badge } from '@/components/ui/badge';
import {
  ArrowRight, AlertTriangle, Calendar, LayoutGrid,
  Activity, Users, DollarSign, TrendingUp, Target, Zap, CheckCircle2,
  Briefcase, Shield, Clock, Wallet, BarChart3,
  FileCheck, GanttChart, MapPin,
} from 'lucide-react';

/* Lazy: Leaflet (~83KB) só carrega quando o bloco do mapa entra em view. */
const ProjectMap = lazy(() =>
  import('@/components/ProjectMap').then(m => ({ default: m.ProjectMap }))
);

/* ── Motion variants ── */
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] } },
};

type Priority = 'risk' | 'attention' | 'normal';

function getProjectPriority(project: Project, progress: number, stages: Stage[]): Priority {
  if (project.status === 'risk') return 'risk';
  const daysLeft = differenceInDays(new Date(project.deadline), new Date());
  if (daysLeft < 0) return 'risk';
  const blocked = stages.some(s => s.status === 'blocked');
  if (blocked || daysLeft < 14 || project.status === 'cooling') return 'attention';
  return 'normal';
}

function getNextStep(project: Project, stages: Stage[], progress: number): string {
  if (stages.length === 0) return 'Definir etapas';
  if (progress === 0) return 'Iniciar primeira etapa';
  const blocked = stages.find(s => s.status === 'blocked');
  if (blocked) return `Desbloquear: ${blocked.name}`;
  const inProg = stages.find(s => s.status === 'in_progress');
  if (inProg) return `Avançar: ${inProg.name}`;
  if (progress === 100) return 'Finalizar projeto';
  const next = stages.find(s => s.status === 'pending');
  if (next) return `Iniciar: ${next.name}`;
  return 'Revisar cronograma';
}

/* ── Priority Badge ── */
function PriorityBadge({ priority }: { priority: Priority }) {
  if (priority === 'risk') {
    return <Badge variant="destructive" className="text-[10px] font-semibold">Risco</Badge>;
  }
  if (priority === 'attention') {
    return <Badge className="bg-status-warning/10 text-[10px] font-semibold text-status-warning border-status-warning/20 hover:bg-status-warning/15">Atenção</Badge>;
  }
  return <Badge variant="secondary" className="bg-status-success/10 text-[10px] font-semibold text-status-success border-status-success/20">OK</Badge>;
}

/* ── Main ── */
const InternalDashboard = () => {
  useChecklistStore();
  const navigate = useNavigate();
  const { projects, calls, costs, updates } = useProjectStore();
  const { user } = useAuth();
  const onlineUsers = usePresence(user?.id);
  const teamMembers = getTeamMembers();
  const pendingApprovalsCount = usePendingApprovalsCount();

  // Estabiliza `today` por sessão de render para não invalidar memos a cada paint.
  const today = useMemo(() => new Date(), []);
  // ── Limites de paginação client-side (incrementais) ──
  const [attentionLimit, setAttentionLimit] = useState(5);
  const [projectsLimit, setProjectsLimit] = useState(6);
  const [updatesLimit, setUpdatesLimit] = useState(5);
  const [todayCallsLimit, setTodayCallsLimit] = useState(5);
  const [decisionsLimit, setDecisionsLimit] = useState(5);

  // ── Data calculations (memoizadas: re-rodam só quando store muda) ──
  const {
    activeProjects, riskProjects, pendingCosts, totalBudget, totalSpent,
    enrichedProjects, needsAttention, avgProgress, onTimeCount, belowExpected,
    todayCalls, upcomingCalls, attentionItems, overloadedMembers, unassignedStages,
    recentUpdates, projectMap, budgetPercent, progressInterpretation, budgetInterpretation,
    decisionItems, ganttItems, heatmapItems, overdueProjectsCount,
  } = useMemo(() => {
    const activeProjects = projects.filter(p => p.status === 'active' || p.status === 'risk');
    const riskProjects = projects.filter(p => p.status === 'risk');
    const pendingCosts = costs.filter(c => c.status === 'pending');
    const totalBudget = projects.reduce((s, p) => s + p.budget, 0);
    const totalSpent = projects.reduce((s, p) => s + getProjectSpent(p.id), 0);

    const enrichedProjects = activeProjects.map(p => {
      const stages = getProjectStages(p.id);
      const progress = getProjectProgressWithChecklist(p.id);
      const priority = getProjectPriority(p, progress, stages);
      const nextStep = getNextStep(p, stages, progress);
      const client = getClient(p.clientId);
      const daysLeft = differenceInDays(new Date(p.deadline), today);
      const insight = getOperationalInsight(stages, progress, p);
      return { ...p, stages, progress, priority, nextStep, client, daysLeft, insight };
    }).sort((a, b) => {
      const order: Record<Priority, number> = { risk: 0, attention: 1, normal: 2 };
      return order[a.priority] - order[b.priority];
    });

    const needsAttention = enrichedProjects.filter(p => p.priority !== 'normal');
    const avgProgress = activeProjects.length > 0
      ? enrichedProjects.reduce((s, p) => s + p.progress, 0) / activeProjects.length
      : 0;
    const onTimeCount = enrichedProjects.filter(p => p.priority === 'normal').length;
    const belowExpected = enrichedProjects.filter(p => p.priority === 'attention').length;
    const overdueProjectsCount = enrichedProjects.filter(p => p.daysLeft < 0).length;

    const scheduledCalls = calls.filter(c => c.status === 'scheduled');
    const todayCalls = scheduledCalls.filter(c => isToday(new Date(c.date)));
    const upcomingCalls = scheduledCalls
      .filter(c => !isToday(new Date(c.date)) && new Date(c.date) > today)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 3);

    const attentionItems: { label: string; context: string; href: string; type: 'risk' | 'warning' | 'action' }[] = [];
    const riskIds = new Set(riskProjects.map(r => r.id));
    riskProjects.forEach(p => {
      attentionItems.push({ label: `${p.name} em risco`, context: 'Requer ação imediata', href: `/internal/projects/${p.id}`, type: 'risk' });
    });
    enrichedProjects.filter(p => p.daysLeft < 0).forEach(p => {
      if (!riskIds.has(p.id)) {
        attentionItems.push({ label: `${p.name} - prazo ultrapassado`, context: `${Math.abs(p.daysLeft)} dias de atraso`, href: `/internal/projects/${p.id}`, type: 'risk' });
      }
    });
    if (pendingCosts.length > 0) {
      attentionItems.push({ label: `${pendingCosts.length} custos aguardando aprovação`, context: formatCurrency(pendingCosts.reduce((s, c) => s + c.amount, 0)), href: '/internal/costs', type: 'warning' });
    }
    enrichedProjects.filter(p => p.stages.length === 0).forEach(p => {
      attentionItems.push({ label: `${p.name} sem etapas definidas`, context: 'Cronograma não configurado', href: `/internal/projects/${p.id}`, type: 'action' });
    });

    const stagesByLeader = new Map<string, number>();
    enrichedProjects.forEach(p => {
      p.stages.filter(s => s.status === 'in_progress').forEach(s => {
        stagesByLeader.set(s.leaderId, (stagesByLeader.get(s.leaderId) || 0) + 1);
      });
    });
    const overloadedMembers = teamMembers.filter(m => (stagesByLeader.get(m.id) || 0) > 3);
    const unassignedStages = enrichedProjects.flatMap(p =>
      p.stages.filter(s => s.status === 'in_progress' && !s.leaderId)
    );

    const recentUpdates = [...updates]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const projectMap = new Map(projects.map(p => [p.id, p.name]));
    const budgetPercent = totalBudget > 0 ? Math.min(Math.round((totalSpent / totalBudget) * 100), 100) : 0;

    const progressInterpretation = avgProgress >= 60
      ? 'Acima do esperado'
      : avgProgress >= 30
      ? 'Dentro do planejado'
      : 'Abaixo do esperado';

    const budgetInterpretation = budgetPercent > 90
      ? 'Limite crítico atingido'
      : budgetPercent > 70
      ? 'Monitorar de perto'
      : 'Consumo sob controle';

    // Pré-slicar/ordenar dados pesados que ficam memoizados.
    const ganttItems = enrichedProjects.slice(0, 6).map(p => ({
      id: p.id,
      name: p.name,
      startDate: p.startDate,
      deadline: p.deadline,
      progress: p.progress,
      status: p.status,
    }));

    const heatmapItems = enrichedProjects
      .map(p => ({
        id: p.id,
        name: p.name,
        deadline: p.deadline,
        progress: p.progress,
        daysLeft: p.daysLeft,
      }))
      .sort((a, b) => a.daysLeft - b.daysLeft)
      .slice(0, 6);

    // Decisões pendentes consolidadas (eram calculadas 2× no JSX).
    const decisionItems: DecisionItem[] = [];
    if (pendingApprovalsCount > 0) {
      decisionItems.push({ type: 'approval', label: `${pendingApprovalsCount} aprovação(ões) pendente(s)`, context: 'Aguardando resposta do cliente', href: '/internal/projects' });
    }
    if (pendingCosts.length > 0) {
      decisionItems.push({ type: 'cost', label: `${pendingCosts.length} custos pendentes`, context: formatCurrency(pendingCosts.reduce((s, c) => s + c.amount, 0)), href: '/internal/costs' });
    }
    enrichedProjects.forEach(p => {
      p.stages.filter(s => s.status === 'blocked').forEach(s => {
        decisionItems.push({ type: 'blocked', label: `${s.name} bloqueada`, context: p.name, href: `/internal/projects/${p.id}` });
      });
    });

    return {
      activeProjects, riskProjects, pendingCosts, totalBudget, totalSpent,
      enrichedProjects, needsAttention, avgProgress, onTimeCount, belowExpected,
      todayCalls, upcomingCalls, attentionItems, overloadedMembers, unassignedStages,
      recentUpdates, projectMap, budgetPercent, progressInterpretation, budgetInterpretation,
      decisionItems, ganttItems, heatmapItems, overdueProjectsCount,
    };
  }, [projects, costs, updates, calls, teamMembers, today, pendingApprovalsCount]);

  const totalRiskSignals = riskProjects.length + overdueProjectsCount;
  const operationalScore = Math.max(0, Math.min(100, Math.round(
    92
    + Math.min(6, avgProgress / 16)
    - riskProjects.length * 12
    - overdueProjectsCount * 10
    - belowExpected * 5
    - Math.min(10, pendingCosts.length * 2)
    - Math.min(8, unassignedStages.length * 2)
    - (budgetPercent > 95 ? 12 : budgetPercent > 80 ? 6 : 0)
  )));
  const commandScoreTone: 'success' | 'warning' | 'danger' =
    operationalScore >= 82 ? 'success' : operationalScore >= 64 ? 'warning' : 'danger';
  const commandSignals = [
    ...attentionItems.slice(0, 3).map((item) => ({
      label: item.label,
      context: item.context,
      href: item.href,
      tone: item.type === 'risk' ? 'danger' as const : item.type === 'warning' ? 'warning' as const : 'info' as const,
    })),
    ...(unassignedStages.length > 0 ? [{
      label: `${unassignedStages.length} etapa${unassignedStages.length === 1 ? '' : 's'} sem líder`,
      context: 'Distribuir responsabilidade operacional',
      href: '/internal/team',
      tone: 'danger' as const,
    }] : []),
    ...(overloadedMembers.length > 0 ? [{
      label: `${overloadedMembers.length} membro${overloadedMembers.length === 1 ? '' : 's'} sobrecarregado${overloadedMembers.length === 1 ? '' : 's'}`,
      context: 'Rebalancear frentes em andamento',
      href: '/internal/team',
      tone: 'warning' as const,
    }] : []),
  ].slice(0, 4);
  const commandStats = [
    {
      label: 'Carteira ativa',
      value: activeProjects.length,
      detail: `${onTimeCount} no prazo`,
      icon: Briefcase,
      tone: 'success' as const,
    },
    {
      label: 'Risco real',
      value: totalRiskSignals,
      detail: totalRiskSignals > 0 ? `${riskProjects.length} em risco · ${overdueProjectsCount} atrasada${overdueProjectsCount === 1 ? '' : 's'}` : 'sem alerta crítico',
      icon: Shield,
      tone: totalRiskSignals > 0 ? 'danger' as const : 'success' as const,
    },
    {
      label: 'Fluxo financeiro',
      value: `${budgetPercent}%`,
      detail: formatCurrency(totalSpent),
      icon: Wallet,
      tone: budgetPercent > 90 ? 'danger' as const : budgetPercent > 70 ? 'warning' as const : 'info' as const,
    },
    {
      label: 'Agenda hoje',
      value: todayCalls.length,
      detail: upcomingCalls.length > 0 ? `${upcomingCalls.length} próximo${upcomingCalls.length === 1 ? '' : 's'}` : 'sem próximo bloqueio',
      icon: Calendar,
      tone: todayCalls.length > 0 ? 'info' as const : 'neutral' as const,
    },
  ];
  const fallbackFocusProject = enrichedProjects[0];
  const commandFocus = commandSignals[0] ?? (fallbackFocusProject ? {
    label: fallbackFocusProject.nextStep,
    context: fallbackFocusProject.name,
    href: `/internal/projects/${fallbackFocusProject.id}`,
    tone: fallbackFocusProject.priority === 'risk' ? 'danger' as const : fallbackFocusProject.priority === 'attention' ? 'warning' as const : 'success' as const,
  } : undefined);
  const commandActions = [
    {
      label: 'Projetos',
      description: needsAttention.length > 0 ? `${needsAttention.length} precisam de ação` : `${activeProjects.length} em operação`,
      href: '/internal/projects',
      icon: Briefcase,
      tone: needsAttention.length > 0 ? 'warning' as const : 'success' as const,
    },
    {
      label: 'Agenda',
      description: todayCalls.length > 0 ? `${todayCalls.length} hoje` : 'abrir calendário',
      href: '/internal/agenda',
      icon: Calendar,
      tone: todayCalls.length > 0 ? 'info' as const : 'neutral' as const,
    },
    {
      label: 'Custos',
      description: pendingCosts.length > 0 ? `${pendingCosts.length} pendentes` : 'sob controle',
      href: '/internal/costs',
      icon: Wallet,
      tone: pendingCosts.length > 0 ? 'warning' as const : 'success' as const,
    },
    {
      label: 'Equipe',
      description: onlineUsers.size > 0 ? `${onlineUsers.size} online` : `${teamMembers.length} membros`,
      href: '/internal/team',
      icon: Users,
      tone: overloadedMembers.length > 0 || unassignedStages.length > 0 ? 'warning' as const : 'neutral' as const,
    },
  ];
  const attentionListItems: ActionListItem[] = attentionItems.slice(0, attentionLimit).map((item) => ({
    label: item.label,
    context: item.context,
    href: item.href,
    tone: item.type === 'risk' ? 'danger' : item.type === 'warning' ? 'warning' : 'info',
  }));
  const decisionListItems: ActionListItem[] = decisionItems.slice(0, decisionsLimit).map((item) => ({
    label: item.label,
    context: item.context,
    href: item.href,
    tone: item.type === 'blocked' ? 'danger' : item.type === 'cost' ? 'warning' : 'info',
  }));

  if (projects.length === 0) {
    return (
      <div className="p-7">
        <EmptyState
          icon={LayoutGrid}
          title="Nenhum projeto ainda"
          description="Comece criando seu primeiro projeto para visualizar o dashboard."
          actionLabel="Criar primeiro projeto"
          onAction={() => navigate('/internal/projects')}
        />
      </div>
    );
  }

  return (
    <div className="internal-page">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <InternalCommandCenter
          score={operationalScore}
          scoreLabel="Pulso da operação"
          scoreTone={commandScoreTone}
          metrics={commandStats}
          signals={commandSignals}
          primaryFocus={commandFocus}
          actions={commandActions}
        />
      </motion.div>

      <motion.div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)]" variants={stagger} initial="hidden" animate="visible">
        <motion.div variants={fadeUp}>
          <OperationalSurface>
            <SectionBar
              icon={<Zap />}
              title="Agora"
              meta={attentionItems.length > 0 ? `${attentionItems.length} pendência${attentionItems.length === 1 ? '' : 's'} para tratar` : 'sem bloqueio crítico'}
              action={
                attentionItems.length > attentionLimit ? (
                  <button type="button" onClick={() => setAttentionLimit(l => l + 5)} className="text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">
                    Mostrar mais
                  </button>
                ) : null
              }
            />
            <div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_320px]">
              <ActionList
                items={attentionListItems}
                emptyLabel="Sem pendência crítica"
                emptyContext="A operação não exige resposta imediata."
              />
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <MetricTile label="Decisões" value={decisionItems.length} detail="aguardando resposta" icon={<FileCheck />} tone={decisionItems.length > 0 ? 'warning' : 'success'} density="compact" />
                  <MetricTile label="Hoje" value={todayCalls.length} detail="agenda do dia" icon={<Calendar />} tone={todayCalls.length > 0 ? 'info' : 'neutral'} density="compact" />
                </div>
                <ActionList
                  items={decisionListItems}
                  emptyLabel="Nenhuma decisão pendente"
                  emptyContext="Aprovações e custos estão sob controle."
                />
                {decisionItems.length > decisionsLimit && (
                  <button type="button" onClick={() => setDecisionsLimit(l => l + 5)} className="w-full rounded-[6px] border border-border px-3 py-2 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground">
                    Mostrar mais decisões (+{Math.min(5, decisionItems.length - decisionsLimit)})
                  </button>
                )}
              </div>
            </div>
          </OperationalSurface>
        </motion.div>

        <motion.div variants={fadeUp}>
          <OperationalSurface>
            <SectionBar
              icon={<Target />}
              title="Carteira"
              meta={`${activeProjects.length} obras ativas · ${onTimeCount} no prazo`}
              action={
                <Link to="/internal/projects" className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">
                  Projetos <ArrowRight className="h-3 w-3" />
                </Link>
              }
            />
            <div className="grid grid-cols-2 gap-2 border-b border-border p-4 lg:grid-cols-4">
              <MetricTile label="Ativas" value={activeProjects.length} detail={`${onTimeCount} no prazo`} icon={<Briefcase />} tone="success" density="compact" />
              <MetricTile label="Risco" value={totalRiskSignals} detail={totalRiskSignals > 0 ? 'requer ação' : 'sem crítico'} icon={<Shield />} tone={totalRiskSignals > 0 ? 'danger' : 'success'} density="compact" />
              <MetricTile label="Progresso" value={`${Math.round(avgProgress)}%`} detail={progressInterpretation} icon={<BarChart3 />} tone={avgProgress >= 50 ? 'success' : avgProgress > 0 ? 'neutral' : 'warning'} density="compact" />
              <MetricTile label="Prazo" value={overdueProjectsCount} detail="obras atrasadas" icon={<Clock />} tone={overdueProjectsCount > 0 ? 'danger' : 'success'} density="compact" />
            </div>
            <div className="divide-y divide-border">
              {enrichedProjects.slice(0, projectsLimit).map((p) => {
                const ringColor = p.priority === 'risk'
                  ? 'hsl(var(--destructive))'
                  : p.priority === 'attention'
                    ? 'hsl(var(--status-warning))'
                    : 'hsl(var(--status-success))';

                return (
                  <Link key={p.id} to={`/internal/projects/${p.id}`} className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-accent/40">
                    <ProgressRing value={p.progress} color={ringColor} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-[13px] font-semibold text-foreground">{p.name}</p>
                        <PriorityBadge priority={p.priority} />
                      </div>
                      <div className="mt-0.5 flex min-w-0 items-center gap-2">
                        <p className="truncate text-[11px] text-muted-foreground">{p.client?.company}</p>
                        {p.insight && <p className="hidden truncate text-[11px] font-medium text-muted-foreground md:block">{p.insight.text}</p>}
                      </div>
                      <StageMiniBars stages={p.stages} className="mt-2 max-w-[220px]" />
                    </div>
                    <div className="hidden min-w-0 max-w-[190px] lg:block">
                      <p className="text-[10.5px] font-medium text-muted-foreground">Próximo passo</p>
                      <p className="mt-0.5 truncate text-[11.5px] font-semibold text-foreground">{p.nextStep}</p>
                    </div>
                    <div className="hidden items-center gap-1.5 xl:flex">
                      <Clock className="h-3 w-3 text-muted-foreground/45" />
                      <span className={p.daysLeft < 0 ? 'text-[11px] font-semibold tabular-nums text-destructive' : p.daysLeft < 14 ? 'text-[11px] font-semibold tabular-nums text-status-warning' : 'text-[11px] font-semibold tabular-nums text-muted-foreground'}>
                        {p.daysLeft < 0 ? `${Math.abs(p.daysLeft)}d atraso` : `${p.daysLeft}d`}
                      </span>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/25 transition-transform group-hover:translate-x-0.5 group-hover:text-muted-foreground" />
                  </Link>
                );
              })}
              {enrichedProjects.length > projectsLimit && (
                <button type="button" onClick={() => setProjectsLimit(l => l + 6)} className="w-full px-4 py-2.5 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground">
                  Mostrar mais obras (+{Math.min(6, enrichedProjects.length - projectsLimit)})
                </button>
              )}
            </div>
          </OperationalSurface>
        </motion.div>
      </motion.div>

      <motion.div className="grid grid-cols-1 gap-4 xl:grid-cols-[420px_minmax(0,1fr)]" variants={stagger} initial="hidden" animate="visible">
        <motion.div variants={fadeUp}>
          <OperationalSurface>
            <SectionBar
              icon={<DollarSign />}
              title="Financeiro"
              meta={budgetInterpretation}
              action={
                <Link to="/internal/costs" className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">
                  Custos <ArrowRight className="h-3 w-3" />
                </Link>
              }
            />
            <div className="space-y-4 p-4">
              <div className="flex items-center gap-5">
                <RadialGauge
                  value={budgetPercent}
                  size={92}
                  strokeWidth={7}
                  tone={budgetPercent > 90 ? 'danger' : budgetPercent > 70 ? 'warning' : 'default'}
                />
                <div className="grid flex-1 gap-2">
                  <MetricTile label="Orçamento" value={formatCurrency(totalBudget)} detail="total contratado" tone="neutral" density="compact" />
                  <MetricTile label="Realizado" value={formatCurrency(totalSpent)} detail={`${budgetPercent}% consumido`} tone={budgetPercent > 90 ? 'danger' : budgetPercent > 70 ? 'warning' : 'success'} density="compact" />
                </div>
              </div>
              <ActionList
                items={pendingCosts.length > 0 ? [{
                  label: `${pendingCosts.length} custos pendentes`,
                  context: formatCurrency(pendingCosts.reduce((s, c) => s + c.amount, 0)),
                  href: '/internal/costs',
                  tone: 'warning',
                }] : []}
                emptyLabel="Fluxo financeiro sob controle"
                emptyContext="Sem custo aguardando aprovação."
              />
            </div>
          </OperationalSurface>
        </motion.div>

        <motion.div variants={fadeUp}>
          <OperationalSurface>
            <SectionBar
              icon={<TrendingUp />}
              title="Operação"
              meta={`${teamMembers.length} profissionais · ${onlineUsers.size} online`}
              action={
                <Link to="/internal/timeline" className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">
                  Timeline <ArrowRight className="h-3 w-3" />
                </Link>
              }
            />
            <div className="grid gap-4 p-4 lg:grid-cols-3">
              <div className="space-y-3">
                <p className="text-[11px] font-medium text-muted-foreground">Agenda</p>
                <ActionList
                  items={[
                    ...todayCalls.slice(0, todayCallsLimit).map((c) => ({
                      label: c.title,
                      context: format(new Date(c.date), 'HH:mm'),
                      tone: 'info' as const,
                    })),
                    ...upcomingCalls.map((c) => ({
                      label: c.title,
                      context: format(new Date(c.date), "dd MMM", { locale: ptBR }),
                      tone: 'neutral' as const,
                    })),
                  ]}
                  emptyLabel="Agenda livre"
                  emptyContext="Nenhum compromisso no radar."
                />
                {todayCalls.length > todayCallsLimit && (
                  <button type="button" onClick={() => setTodayCallsLimit(l => l + 5)} className="w-full rounded-[6px] border border-border px-3 py-2 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground">
                    Mostrar mais agenda
                  </button>
                )}
              </div>

              <div className="space-y-3">
                <p className="text-[11px] font-medium text-muted-foreground">Atividade</p>
                <ActionList
                  items={recentUpdates.slice(0, updatesLimit).map((u) => ({
                    label: u.title,
                    context: projectMap.get(u.projectId) || 'Projeto',
                    meta: relativeTime(u.createdAt),
                    tone: 'neutral',
                  }))}
                  emptyLabel="Sem atividade recente"
                  emptyContext="As atualizações aparecerão aqui."
                />
                {recentUpdates.length > updatesLimit && (
                  <button type="button" onClick={() => setUpdatesLimit(l => l + 5)} className="w-full rounded-[6px] border border-border px-3 py-2 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground">
                    Mostrar mais atividade
                  </button>
                )}
              </div>

              <div className="space-y-3">
                <p className="text-[11px] font-medium text-muted-foreground">Equipe</p>
                <div className="rounded-[6px] border border-border bg-background px-3 py-2.5">
                  <HealthMetric label="Cadastrados" value={String(teamMembers.length)} icon={<Users className="h-3 w-3" />} />
                  <HealthMetric label="Online agora" value={String(onlineUsers.size)} tone="positive" icon={<Activity className="h-3 w-3" />} />
                  <HealthMetric label="Sobrecarga" value={String(overloadedMembers.length)} tone={overloadedMembers.length > 0 ? 'warning' : 'positive'} icon={<AlertTriangle className="h-3 w-3" />} />
                  <HealthMetric label="Sem líder" value={String(unassignedStages.length)} tone={unassignedStages.length > 0 ? 'risk' : 'positive'} icon={<Target className="h-3 w-3" />} />
                </div>
              </div>
            </div>
          </OperationalSurface>
        </motion.div>
      </motion.div>

      <motion.div className="grid grid-cols-1 gap-4 xl:grid-cols-2" variants={stagger} initial="hidden" animate="visible">
        <motion.div variants={fadeUp}>
          <OperationalSurface>
            <SectionBar
              icon={<Clock />}
              title="Prazos e cronograma"
              meta="visão consolidada da carteira"
              action={
                <Link to="/internal/projects" className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">
                  Ver todos <ArrowRight className="h-3 w-3" />
                </Link>
              }
            />
            <div className="grid gap-4 p-4 lg:grid-cols-2">
              <DeadlineHeatmap items={heatmapItems} />
              <MiniGantt items={ganttItems} />
            </div>
          </OperationalSurface>
        </motion.div>

        <motion.div variants={fadeUp}>
          <OperationalSurface>
            <SectionBar
              icon={<MapPin />}
              title="Localização das obras"
              meta={`${projects.filter(p => p.latitude != null).length} localizadas`}
            />
            <Suspense fallback={<div className="h-[340px] w-full bg-muted/30" aria-hidden />}>
              <ProjectMap
                projects={projects}
                height={340}
                onProjectClick={(id) => navigate(`/internal/projects/${id}`)}
              />
            </Suspense>
          </OperationalSurface>
        </motion.div>
      </motion.div>
    </div>
  );
};

/* ── Health Metric Row ── */
function HealthMetric({
  label,
  value,
  tone,
  icon,
}: {
  label: string;
  value: string;
  tone?: 'positive' | 'warning' | 'risk';
  icon?: React.ReactNode;
}) {
  const toneConfig = {
    risk: { badge: 'bg-destructive/10 text-destructive border-destructive/20', iconColor: 'text-destructive' },
    warning: { badge: 'bg-status-warning/10 text-status-warning border-status-warning/20', iconColor: 'text-status-warning' },
    positive: { badge: 'bg-status-success/10 text-status-success border-status-success/20', iconColor: 'text-status-success' },
  };

  const config = tone ? toneConfig[tone] : null;

  return (
    <div className="flex items-center justify-between py-1.5 group">
      <div className="flex items-center gap-2.5">
        {icon && (
          <div className={`text-muted-foreground/40 ${config ? config.iconColor : ''}`}>
            {icon}
          </div>
        )}
        <p className="text-[11.5px] text-muted-foreground group-hover:text-foreground transition-colors">{label}</p>
      </div>
      {config ? (
        <Badge className={`text-[10px] font-semibold tabular-nums px-1.5 py-0 ${config.badge}`}>
          {value}
        </Badge>
      ) : (
        <span className="text-[12px] font-semibold tabular-nums text-foreground">{value}</span>
      )}
    </div>
  );
}

export default InternalDashboard;
