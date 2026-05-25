import { differenceInDays, format, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { lazy, Suspense, useMemo, useState, type ReactNode } from 'react';
import { getProjectStages, getProjectSpent } from '@/stores/projectStore';
import { cn, formatCurrency } from '@/lib/utils';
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
import { OperationalSurface, SectionBar } from '@/components/operational/OperationalPrimitives';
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
  Briefcase, Clock, Wallet, BarChart3,
  FileCheck, MapPin,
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

type DashboardTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const toneText: Record<DashboardTone, string> = {
  success: 'text-status-success',
  warning: 'text-status-warning',
  danger: 'text-destructive',
  info: 'text-status-info',
  neutral: 'text-muted-foreground',
};

const toneDot: Record<DashboardTone, string> = {
  success: 'bg-status-success',
  warning: 'bg-status-warning',
  danger: 'bg-destructive',
  info: 'bg-status-info',
  neutral: 'bg-muted-foreground/35',
};

const toneSoft: Record<DashboardTone, string> = {
  success: 'bg-status-success/10 text-status-success',
  warning: 'bg-status-warning/10 text-status-warning',
  danger: 'bg-destructive/10 text-destructive',
  info: 'bg-status-info/10 text-status-info',
  neutral: 'bg-muted text-muted-foreground',
};

function attentionTone(type: 'risk' | 'warning' | 'action'): DashboardTone {
  if (type === 'risk') return 'danger';
  if (type === 'warning') return 'warning';
  return 'info';
}

interface QueueItem {
  label: string;
  context: string;
  href?: string;
  meta?: string;
  tone?: DashboardTone;
}

function QueueRow({ item, compact = false }: { item: QueueItem; compact?: boolean }) {
  const content = (
    <div className={cn('group flex items-center gap-3 transition-colors hover:bg-accent/35', compact ? 'px-3 py-2.5' : 'px-4 py-3')}>
      <span className={cn('h-2 w-2 shrink-0 rounded-full', toneDot[item.tone || 'neutral'])} />
      <div className="min-w-0 flex-1">
        <p className={cn('truncate font-semibold text-foreground', compact ? 'text-[12px]' : 'text-[13px]')}>{item.label}</p>
        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{item.context}</p>
      </div>
      {item.meta && <span className="shrink-0 text-[10.5px] font-semibold text-muted-foreground">{item.meta}</span>}
      {item.href && <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/30 transition-transform group-hover:translate-x-0.5 group-hover:text-muted-foreground" />}
    </div>
  );

  return item.href ? (
    <Link to={item.href}>
      {content}
    </Link>
  ) : content;
}

function StatusRow({
  label,
  value,
  detail,
  tone = 'neutral',
  icon,
}: {
  label: string;
  value: string | number;
  detail?: string;
  tone?: DashboardTone;
  icon?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px]', toneSoft[tone])}>
          {icon}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[12px] font-semibold text-foreground">{label}</p>
          {detail && <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{detail}</p>}
        </div>
      </div>
      <span className={cn('shrink-0 font-mono-data text-[16px] font-semibold tabular-nums', toneText[tone])}>{value}</span>
    </div>
  );
}

function MiniStat({
  label,
  value,
  detail,
  tone = 'neutral',
}: {
  label: string;
  value: string | number;
  detail?: string;
  tone?: DashboardTone;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
      <p className={cn('mt-1 truncate font-mono-data text-[22px] font-semibold leading-none tabular-nums text-foreground', tone !== 'neutral' && toneText[tone])}>{value}</p>
      {detail && <p className="mt-1 truncate text-[11px] text-muted-foreground">{detail}</p>}
    </div>
  );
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
  const [projectsLimit, setProjectsLimit] = useState(5);
  const [updatesLimit, setUpdatesLimit] = useState(5);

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
  const fallbackFocusProject = enrichedProjects[0];
  const primaryAction: QueueItem = attentionItems[0]
    ? {
      label: attentionItems[0].label,
      context: attentionItems[0].context,
      href: attentionItems[0].href,
      tone: attentionTone(attentionItems[0].type),
    }
    : fallbackFocusProject
      ? {
        label: fallbackFocusProject.nextStep,
        context: fallbackFocusProject.name,
        href: `/internal/projects/${fallbackFocusProject.id}`,
        tone: fallbackFocusProject.priority === 'risk' ? 'danger' : fallbackFocusProject.priority === 'attention' ? 'warning' : 'success',
      }
      : {
        label: 'Operação estável',
        context: 'Nenhuma ação crítica para agora.',
        href: '/internal/projects',
        tone: 'success',
      };
  const operationState = totalRiskSignals > 0
    ? 'Atenção necessária'
    : needsAttention.length > 0
      ? 'Acompanhar de perto'
      : 'Sob controle';
  const urgentQueue: QueueItem[] = [
    ...attentionItems.slice(0, 4).map((item) => ({
      label: item.label,
      context: item.context,
      href: item.href,
      tone: attentionTone(item.type),
    })),
    ...decisionItems.slice(0, 3).map((item) => ({
      label: item.label,
      context: item.context,
      href: item.href,
      tone: item.type === 'blocked' ? 'danger' as DashboardTone : item.type === 'cost' ? 'warning' as DashboardTone : 'info' as DashboardTone,
    })),
    ...todayCalls.slice(0, 2).map((call) => ({
      label: call.title,
      context: format(new Date(call.date), 'HH:mm'),
      tone: 'info' as DashboardTone,
    })),
  ];
  const todayQueue: QueueItem[] = urgentQueue.length > 0
    ? urgentQueue.slice(0, 7)
    : [
      primaryAction,
      {
        label: 'Revisar carteira',
        context: `${activeProjects.length} obra${activeProjects.length === 1 ? '' : 's'} em andamento`,
        href: '/internal/projects',
        tone: 'neutral',
      },
      {
        label: 'Conferir cronograma',
        context: `${heatmapItems.length} prazo${heatmapItems.length === 1 ? '' : 's'} no radar`,
        href: '/internal/agenda',
        tone: 'neutral',
      },
    ];
  const financeTone: DashboardTone = budgetPercent > 90 ? 'danger' : budgetPercent > 70 ? 'warning' : 'success';
  const deadlineTone: DashboardTone = overdueProjectsCount > 0 ? 'danger' : belowExpected > 0 ? 'warning' : 'success';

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
      <motion.div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_400px]" variants={stagger} initial="hidden" animate="visible">
        <motion.div variants={fadeUp}>
          <OperationalSurface className="min-h-[360px]">
            <div className="grid h-full lg:grid-cols-[minmax(0,1fr)_300px]">
              <div className="p-5 sm:p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 max-w-3xl">
                    <div className="inline-flex items-center gap-2 rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                      <span className={cn('h-1.5 w-1.5 rounded-full', toneDot[commandScoreTone])} />
                      {operationState}
                    </div>
                    <h1 className="mt-4 max-w-3xl text-[28px] font-semibold leading-[1.08] text-foreground sm:text-[34px]">
                      {primaryAction.label}
                    </h1>
                    <p className="mt-2 max-w-2xl text-[13px] leading-6 text-muted-foreground">
                      {primaryAction.context}
                    </p>
                  </div>

                  <div className="w-full shrink-0 rounded-[6px] border border-border bg-background px-4 py-3.5 lg:w-[180px]">
                    <p className="text-[11px] font-medium text-muted-foreground">Pulso operacional</p>
                    <div className="mt-2 flex items-end gap-1.5">
                      <span className={cn('font-mono-data text-[42px] font-semibold leading-none tracking-tight', toneText[commandScoreTone])}>
                        {operationalScore}
                      </span>
                      <span className="mb-1.5 text-[11px] font-semibold text-muted-foreground">/100</span>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className={cn('h-full rounded-full', toneDot[commandScoreTone])} style={{ width: `${operationalScore}%` }} />
                    </div>
                  </div>
                </div>

                <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <Link to={primaryAction.href || '/internal/projects'} className="group flex min-h-[88px] flex-col justify-between rounded-[6px] border border-border bg-foreground px-4 py-3 text-background transition-opacity hover:opacity-90 sm:col-span-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] font-medium text-background/65">Ação recomendada</span>
                      <ArrowRight className="h-4 w-4 text-background/55 transition-transform group-hover:translate-x-0.5 group-hover:text-background" />
                    </div>
                    <p className="line-clamp-2 text-[14px] font-semibold leading-5">{primaryAction.label}</p>
                  </Link>
                  <MiniStat label="Obras ativas" value={activeProjects.length} detail={`${onTimeCount} no prazo`} tone="success" />
                  <MiniStat label="Risco real" value={totalRiskSignals} detail={totalRiskSignals > 0 ? 'intervir agora' : 'sem crítico'} tone={totalRiskSignals > 0 ? 'danger' : 'success'} />
                </div>

                <div className="mt-7 grid gap-5 md:grid-cols-3">
                  <div>
                    <p className="text-[11px] font-medium text-muted-foreground">Progresso médio</p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-foreground" style={{ width: `${Math.round(avgProgress)}%` }} />
                    </div>
                    <p className="mt-2 text-[12px] font-semibold text-foreground">{Math.round(avgProgress)}%</p>
                    <p className="text-[11px] text-muted-foreground">{progressInterpretation}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-muted-foreground">Financeiro</p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                      <div className={cn('h-full rounded-full', toneDot[financeTone])} style={{ width: `${budgetPercent}%` }} />
                    </div>
                    <p className="mt-2 text-[12px] font-semibold text-foreground">{budgetPercent}% consumido</p>
                    <p className="text-[11px] text-muted-foreground">{formatCurrency(totalSpent)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-muted-foreground">Prazo</p>
                    <div className="mt-3 flex items-center gap-2">
                      <span className={cn('h-2 w-2 rounded-full', toneDot[deadlineTone])} />
                      <span className="text-[12px] font-semibold text-foreground">{overdueProjectsCount} atrasada{overdueProjectsCount === 1 ? '' : 's'}</span>
                    </div>
                    <p className="mt-2 text-[11px] text-muted-foreground">{belowExpected} em atenção · {upcomingCalls.length} compromissos próximos</p>
                  </div>
                </div>
              </div>

              <aside className="border-t border-border bg-muted/20 lg:border-l lg:border-t-0">
                <SectionBar
                  icon={<Activity />}
                  title="Leitura rápida"
                  meta="estado da operação"
                />
                <div className="divide-y divide-border px-4">
                  <StatusRow label="Carteira" value={activeProjects.length} detail={`${needsAttention.length} em atenção`} tone={needsAttention.length > 0 ? 'warning' : 'success'} icon={<Briefcase className="h-4 w-4" />} />
                  <StatusRow label="Aprovações" value={decisionItems.length} detail="decisões abertas" tone={decisionItems.length > 0 ? 'warning' : 'success'} icon={<FileCheck className="h-4 w-4" />} />
                  <StatusRow label="Custos" value={pendingCosts.length} detail={budgetInterpretation} tone={pendingCosts.length > 0 ? 'warning' : 'success'} icon={<Wallet className="h-4 w-4" />} />
                  <StatusRow label="Equipe" value={onlineUsers.size} detail={`${teamMembers.length} cadastrados`} tone={overloadedMembers.length > 0 || unassignedStages.length > 0 ? 'warning' : 'neutral'} icon={<Users className="h-4 w-4" />} />
                </div>
              </aside>
            </div>
          </OperationalSurface>
        </motion.div>

        <motion.div variants={fadeUp}>
          <OperationalSurface className="h-full">
            <SectionBar icon={<Zap />} title="Fila de ação" meta={urgentQueue.length > 0 ? `${todayQueue.length} itens` : 'sugestões de continuidade'} />
            <div className="divide-y divide-border">
              {todayQueue.length > 0 ? (
                todayQueue.map((item) => <QueueRow key={`${item.label}-${item.context}`} item={item} />)
              ) : (
                <div className="flex min-h-[210px] flex-col items-center justify-center px-6 text-center">
                  <CheckCircle2 className="h-7 w-7 text-status-success" />
                  <p className="mt-3 text-[13px] font-semibold text-foreground">Nada urgente agora</p>
                  <p className="mt-1 max-w-[220px] text-[11px] leading-5 text-muted-foreground">A carteira está sem bloqueios críticos, aprovações ou agenda imediata.</p>
                </div>
              )}
            </div>
          </OperationalSurface>
        </motion.div>
      </motion.div>

      <motion.div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_400px]" variants={stagger} initial="hidden" animate="visible">
        <motion.div variants={fadeUp}>
          <OperationalSurface>
            <SectionBar
              icon={<Target />}
              title="Obras em operação"
              meta={`${activeProjects.length} ativas · ${needsAttention.length} em atenção`}
              action={
                <Link to="/internal/projects" className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">
                  Projetos <ArrowRight className="h-3 w-3" />
                </Link>
              }
            />
            <div className="hidden grid-cols-[minmax(250px,1fr)_140px_minmax(220px,0.7fr)_96px] gap-4 border-b border-border bg-muted/25 px-4 py-2.5 text-[10.5px] font-semibold text-muted-foreground lg:grid">
              <span>Obra</span>
              <span>Progresso</span>
              <span>Próximo passo</span>
              <span className="text-right">Prazo</span>
            </div>
            <div className="divide-y divide-border">
              {enrichedProjects.slice(0, projectsLimit).map((p) => {
                const ringColor = p.priority === 'risk'
                  ? 'hsl(var(--destructive))'
                  : p.priority === 'attention'
                    ? 'hsl(var(--status-warning))'
                    : 'hsl(var(--status-success))';

                return (
                  <Link key={p.id} to={`/internal/projects/${p.id}`} className="group grid gap-3 px-4 py-4 transition-colors hover:bg-accent/35 lg:grid-cols-[minmax(250px,1fr)_140px_minmax(220px,0.7fr)_96px] lg:items-center lg:gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <ProgressRing value={p.progress} color={ringColor} size={46} strokeWidth={4} />
                      <div className="min-w-0">
                        <div className="flex min-w-0 items-center gap-2">
                          <p className="truncate text-[13px] font-semibold text-foreground">{p.name}</p>
                          <PriorityBadge priority={p.priority} />
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{p.client?.company || 'Cliente sem vínculo'}</p>
                      </div>
                    </div>
                    <div className="min-w-0">
                      <StageMiniBars stages={p.stages} className="max-w-[180px]" />
                      <p className="mt-1 text-[11px] font-semibold tabular-nums text-foreground">{p.progress}%</p>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-semibold text-foreground">{p.nextStep}</p>
                      {p.insight && <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{p.insight.text}</p>}
                    </div>
                    <div className="flex items-center justify-between gap-3 lg:justify-end">
                      <span className={p.daysLeft < 0 ? 'text-[11px] font-semibold tabular-nums text-destructive' : p.daysLeft < 14 ? 'text-[11px] font-semibold tabular-nums text-status-warning' : 'text-[11px] font-semibold tabular-nums text-muted-foreground'}>
                        {p.daysLeft < 0 ? `${Math.abs(p.daysLeft)}d atraso` : `${p.daysLeft}d`}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/25 transition-transform group-hover:translate-x-0.5 group-hover:text-muted-foreground" />
                    </div>
                  </Link>
                );
              })}
              {enrichedProjects.length > projectsLimit && (
                <button type="button" onClick={() => setProjectsLimit(l => l + 5)} className="w-full px-4 py-3 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground">
                  Mostrar mais obras (+{Math.min(5, enrichedProjects.length - projectsLimit)})
                </button>
              )}
            </div>
          </OperationalSurface>
        </motion.div>

        <motion.div variants={fadeUp}>
          <div className="space-y-4">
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
              <div className="p-4">
                <div className="flex items-center gap-5">
                  <RadialGauge
                    value={budgetPercent}
                    size={104}
                    strokeWidth={7}
                    tone={budgetPercent > 90 ? 'danger' : budgetPercent > 70 ? 'warning' : 'default'}
                  />
                  <div className="min-w-0 flex-1 divide-y divide-border">
                    <StatusRow label="Orçamento" value={formatCurrency(totalBudget)} detail="total contratado" tone="neutral" icon={<Wallet className="h-4 w-4" />} />
                    <StatusRow label="Realizado" value={formatCurrency(totalSpent)} detail={`${budgetPercent}% consumido`} tone={financeTone} icon={<BarChart3 className="h-4 w-4" />} />
                    <StatusRow label="Pendências" value={pendingCosts.length} detail="custos aguardando" tone={pendingCosts.length > 0 ? 'warning' : 'success'} icon={<FileCheck className="h-4 w-4" />} />
                  </div>
                </div>
              </div>
            </OperationalSurface>

            <OperationalSurface>
              <SectionBar
                icon={<TrendingUp />}
                title="Ritmo da operação"
                meta={`${teamMembers.length} profissionais · ${onlineUsers.size} online`}
                action={
                  <Link to="/internal/timeline" className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">
                    Timeline <ArrowRight className="h-3 w-3" />
                  </Link>
                }
              />
              <div className="divide-y divide-border px-4">
                <StatusRow label="Agenda de hoje" value={todayCalls.length} detail={upcomingCalls.length > 0 ? `${upcomingCalls.length} próximos` : 'sem compromisso próximo'} tone={todayCalls.length > 0 ? 'info' : 'success'} icon={<Calendar className="h-4 w-4" />} />
                <StatusRow label="Atualizações" value={recentUpdates.length} detail="atividade registrada" tone="neutral" icon={<Activity className="h-4 w-4" />} />
                <StatusRow label="Sobrecarga" value={overloadedMembers.length} detail="membros acima do limite" tone={overloadedMembers.length > 0 ? 'warning' : 'success'} icon={<AlertTriangle className="h-4 w-4" />} />
                <StatusRow label="Sem líder" value={unassignedStages.length} detail="etapas sem responsável" tone={unassignedStages.length > 0 ? 'danger' : 'success'} icon={<Target className="h-4 w-4" />} />
              </div>
            </OperationalSurface>
          </div>
        </motion.div>
      </motion.div>

      <motion.div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_420px]" variants={stagger} initial="hidden" animate="visible">
        <motion.div variants={fadeUp}>
          <OperationalSurface>
            <SectionBar
              icon={<Clock />}
              title="Prazos e cronograma"
              meta="próximos riscos de entrega"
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
          <OperationalSurface className="h-full">
            <SectionBar
              icon={<Activity />}
              title="Atividade recente"
              meta={recentUpdates.length > 0 ? `${recentUpdates.length} atualizações` : 'sem histórico recente'}
            />
            <div className="divide-y divide-border">
              {recentUpdates.length > 0 ? (
                recentUpdates.slice(0, updatesLimit).map((update) => (
                  <QueueRow
                    key={update.id}
                    compact
                    item={{
                      label: update.title,
                      context: projectMap.get(update.projectId) || 'Projeto',
                      meta: relativeTime(update.createdAt),
                      tone: 'neutral',
                    }}
                  />
                ))
              ) : (
                <div className="flex min-h-[180px] flex-col items-center justify-center px-6 text-center">
                  <CheckCircle2 className="h-7 w-7 text-muted-foreground/45" />
                  <p className="mt-3 text-[13px] font-semibold text-foreground">Sem atividade recente</p>
                  <p className="mt-1 max-w-[220px] text-[11px] leading-5 text-muted-foreground">As atualizações das obras aparecerão aqui.</p>
                </div>
              )}
              {recentUpdates.length > updatesLimit && (
                <button type="button" onClick={() => setUpdatesLimit(l => l + 5)} className="w-full px-4 py-3 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground">
                  Mostrar mais atividade (+{Math.min(5, recentUpdates.length - updatesLimit)})
                </button>
              )}
            </div>
          </OperationalSurface>
        </motion.div>
      </motion.div>

      <motion.div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_420px]" variants={stagger} initial="hidden" animate="visible">
        <motion.div variants={fadeUp}>
          <OperationalSurface>
            <SectionBar
              icon={<Calendar />}
              title="Agenda"
              meta={todayCalls.length > 0 ? `${todayCalls.length} hoje` : 'sem compromisso hoje'}
              action={
                <Link to="/internal/agenda" className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">
                  Abrir <ArrowRight className="h-3 w-3" />
                </Link>
              }
            />
            <div className="grid gap-4 p-4 md:grid-cols-2">
              <div className="divide-y divide-border rounded-[6px] border border-border bg-background">
                <div className="px-3 py-2 text-[11px] font-semibold text-muted-foreground">Hoje</div>
                {todayCalls.length > 0 ? todayCalls.slice(0, 4).map((call) => (
                  <QueueRow
                    key={call.id}
                    compact
                    item={{
                      label: call.title,
                      context: format(new Date(call.date), 'HH:mm'),
                      tone: 'info',
                    }}
                  />
                )) : (
                  <div className="px-3 py-5 text-[12px] text-muted-foreground">Nenhum compromisso.</div>
                )}
              </div>
              <div className="divide-y divide-border rounded-[6px] border border-border bg-background">
                <div className="px-3 py-2 text-[11px] font-semibold text-muted-foreground">Próximos</div>
                {upcomingCalls.length > 0 ? upcomingCalls.map((call) => (
                  <QueueRow
                    key={call.id}
                    compact
                    item={{
                      label: call.title,
                      context: format(new Date(call.date), "dd MMM 'às' HH:mm", { locale: ptBR }),
                      tone: 'neutral',
                    }}
                  />
                )) : (
                  <div className="px-3 py-5 text-[12px] text-muted-foreground">Sem agenda futura no radar.</div>
                )}
              </div>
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

export default InternalDashboard;
