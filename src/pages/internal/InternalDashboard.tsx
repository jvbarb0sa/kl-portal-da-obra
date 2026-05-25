import { differenceInDays, format, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { lazy, Suspense, useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/components/AuthProvider';
import { EmptyState } from '@/components/EmptyState';
import { getOperationalInsight } from '@/components/OperationalInsight';
import { DeadlineHeatmap } from '@/components/dashboard/DeadlineHeatmap';
import { MiniGantt } from '@/components/dashboard/MiniGantt';
import type { DecisionItem } from '@/components/dashboard/PendingDecisions';
import { StageMiniBars } from '@/components/dashboard/StageMiniBars';
import { OperationalSurface, SectionBar } from '@/components/operational/OperationalPrimitives';
import { Badge } from '@/components/ui/badge';
import { usePendingApprovalsCount } from '@/hooks/usePendingApprovalsCount';
import { usePresence } from '@/hooks/usePresence';
import { relativeTime } from '@/lib/relativeTime';
import { cn, formatCurrency } from '@/lib/utils';
import { getClient } from '@/stores/clientStore';
import { getChecklistItemState, getProjectProgressWithChecklist, useChecklistStore } from '@/stores/checklistStore';
import { getProjectSpent, getProjectStages, useProjectStore } from '@/stores/projectStore';
import { getTeamMembers } from '@/stores/teamStore';
import type { Project, Stage } from '@/types';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck,
  LayoutGrid,
  Target,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';

const ProjectMap = lazy(() =>
  import('@/components/ProjectMap').then(m => ({ default: m.ProjectMap }))
);

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] } },
};

type Priority = 'risk' | 'attention' | 'normal';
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
  const inProgress = stages.find(s => s.status === 'in_progress');
  if (inProgress) return `Avançar: ${inProgress.name}`;
  if (progress === 100) return 'Finalizar projeto';
  const next = stages.find(s => s.status === 'pending');
  if (next) return `Iniciar: ${next.name}`;
  return 'Revisar cronograma';
}

function priorityTone(priority: Priority): DashboardTone {
  if (priority === 'risk') return 'danger';
  if (priority === 'attention') return 'warning';
  return 'success';
}

function priorityLabel(priority: Priority) {
  if (priority === 'risk') return 'Risco';
  if (priority === 'attention') return 'Atenção';
  return 'OK';
}

function actionTone(type: 'risk' | 'warning' | 'action'): DashboardTone {
  if (type === 'risk') return 'danger';
  if (type === 'warning') return 'warning';
  return 'info';
}

function daysLabel(daysLeft: number) {
  if (daysLeft < 0) return `${Math.abs(daysLeft)}d atraso`;
  if (daysLeft === 0) return 'vence hoje';
  return `${daysLeft}d`;
}

interface QueueItem {
  label: string;
  context: string;
  href?: string;
  meta?: string;
  tone?: DashboardTone;
  icon?: ReactNode;
}

function PriorityBadge({ priority }: { priority: Priority }) {
  const tone = priorityTone(priority);
  return (
    <Badge className={cn('border px-1.5 py-0 text-[10px] font-semibold', toneSoft[tone])}>
      {priorityLabel(priority)}
    </Badge>
  );
}

function QueueRow({ item, compact = false }: { item: QueueItem; compact?: boolean }) {
  const row = (
    <div className={cn('group flex items-center gap-3 transition-colors hover:bg-accent/35', compact ? 'px-3 py-2.5' : 'px-4 py-3.5')}>
      <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px]', toneSoft[item.tone || 'neutral'])}>
        {item.icon || <span className={cn('h-1.5 w-1.5 rounded-full', toneDot[item.tone || 'neutral'])} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn('truncate font-semibold text-foreground', compact ? 'text-[12px]' : 'text-[13px]')}>{item.label}</p>
        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{item.context}</p>
      </div>
      {item.meta && <span className="shrink-0 text-[10.5px] font-semibold tabular-nums text-muted-foreground">{item.meta}</span>}
      {item.href && <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/30 transition-transform group-hover:translate-x-0.5 group-hover:text-muted-foreground" />}
    </div>
  );

  return item.href ? <Link to={item.href}>{row}</Link> : row;
}

function ProgressTrack({ value, tone = 'success' }: { value: number; tone?: DashboardTone }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
      <div className={cn('h-full rounded-full', toneDot[tone])} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

function getGreeting(date: Date) {
  const hour = date.getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

function getFirstName(name?: string | null) {
  return name?.trim().split(/\s+/)[0] || 'João';
}

function WorkLane({
  title,
  meta,
  items,
  tone,
  emptyLabel,
  emptyContext,
}: {
  title: string;
  meta: string;
  items: QueueItem[];
  tone: DashboardTone;
  emptyLabel: string;
  emptyContext: string;
}) {
  return (
    <div className="min-w-0 rounded-[6px] border border-border bg-background">
      <div className="flex min-h-[58px] items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn('h-2 w-2 rounded-full', toneDot[tone])} />
            <p className="truncate text-[13px] font-semibold text-foreground">{title}</p>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{meta}</p>
        </div>
        <span className={cn('rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums', toneSoft[tone])}>{items.length}</span>
      </div>
      <div className="divide-y divide-border">
        {items.length > 0 ? items.map(item => {
          const content = (
            <div className="group flex min-h-[70px] items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/35">
              <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', toneDot[item.tone || tone])} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-foreground">{item.label}</p>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{item.context}</p>
              </div>
              {item.meta && <span className="shrink-0 text-[10.5px] font-semibold tabular-nums text-muted-foreground">{item.meta}</span>}
              {item.href && <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/30 transition-transform group-hover:translate-x-0.5 group-hover:text-muted-foreground" />}
            </div>
          );
          return item.href ? <Link key={`${item.label}-${item.context}`} to={item.href}>{content}</Link> : <div key={`${item.label}-${item.context}`}>{content}</div>;
        }) : (
          <div className="flex min-h-[140px] items-center px-4 py-4">
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-foreground">{emptyLabel}</p>
              <p className="mt-1 max-w-[260px] text-[11px] leading-5 text-muted-foreground">{emptyContext}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailRow({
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
  icon: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px]', toneSoft[tone])}>{icon}</span>
        <div className="min-w-0">
          <p className="truncate text-[12px] font-semibold text-foreground">{label}</p>
          {detail && <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{detail}</p>}
        </div>
      </div>
      <p className={cn('shrink-0 font-mono-data text-[15px] font-semibold tabular-nums text-foreground', tone !== 'neutral' && toneText[tone])}>{value}</p>
    </div>
  );
}

const InternalDashboard = () => {
  useChecklistStore();
  const navigate = useNavigate();
  const { projects, calls, costs, updates } = useProjectStore();
  const { user, profile } = useAuth();
  const onlineUsers = usePresence(user?.id);
  const teamMembers = getTeamMembers();
  const pendingApprovalsCount = usePendingApprovalsCount();
  const today = useMemo(() => new Date(), []);
  const [projectsLimit, setProjectsLimit] = useState(5);
  const [updatesLimit, setUpdatesLimit] = useState(5);

  const {
    activeProjects,
    riskProjects,
    pendingCosts,
    totalBudget,
    totalSpent,
    enrichedProjects,
    needsAttention,
    avgProgress,
    onTimeCount,
    belowExpected,
    todayCalls,
    upcomingCalls,
    attentionItems,
    overloadedMembers,
    unassignedStages,
    recentUpdates,
    projectMap,
    budgetPercent,
    progressInterpretation,
    budgetInterpretation,
    decisionItems,
    ganttItems,
    heatmapItems,
    overdueProjectsCount,
  } = useMemo(() => {
    const activeProjects = projects.filter(p => p.status === 'active' || p.status === 'risk');
    const riskProjects = projects.filter(p => p.status === 'risk');
    const pendingCosts = costs.filter(c => c.status === 'pending');
    const totalBudget = projects.reduce((sum, project) => sum + project.budget, 0);
    const totalSpent = projects.reduce((sum, project) => sum + getProjectSpent(project.id), 0);

    const enrichedProjects = activeProjects.map(project => {
      const stages = getProjectStages(project.id);
      const progress = getProjectProgressWithChecklist(project.id);
      const priority = getProjectPriority(project, progress, stages);
      const nextStep = getNextStep(project, stages, progress);
      const client = getClient(project.clientId);
      const daysLeft = differenceInDays(new Date(project.deadline), today);
      const insight = getOperationalInsight(stages, progress, project);
      const spent = getProjectSpent(project.id);
      const currentStage = stages.find(stage => stage.id === project.currentStageId)
        || stages.find(stage => stage.status === 'in_progress')
        || stages[0];
      const owner = currentStage ? teamMembers.find(member => member.id === currentStage.leaderId) : undefined;
      const checkedItems = stages.reduce((sum, stage) => (
        sum + (stage.checklist || []).filter(item => getChecklistItemState(item.id, item.completed)).length
      ), 0);
      return {
        ...project,
        stages,
        progress,
        priority,
        nextStep,
        client,
        daysLeft,
        insight,
        spent,
        currentStage,
        owner,
        checkedItems,
        budgetUsage: project.budget > 0 ? Math.min(Math.round((spent / project.budget) * 100), 100) : 0,
      };
    }).sort((a, b) => {
      const order: Record<Priority, number> = { risk: 0, attention: 1, normal: 2 };
      if (order[a.priority] !== order[b.priority]) return order[a.priority] - order[b.priority];
      return a.daysLeft - b.daysLeft;
    });

    const needsAttention = enrichedProjects.filter(project => project.priority !== 'normal');
    const avgProgress = activeProjects.length > 0
      ? enrichedProjects.reduce((sum, project) => sum + project.progress, 0) / activeProjects.length
      : 0;
    const onTimeCount = enrichedProjects.filter(project => project.priority === 'normal').length;
    const belowExpected = enrichedProjects.filter(project => project.priority === 'attention').length;
    const overdueProjectsCount = enrichedProjects.filter(project => project.daysLeft < 0).length;

    const scheduledCalls = calls.filter(call => call.status === 'scheduled');
    const todayCalls = scheduledCalls.filter(call => isToday(new Date(call.date)));
    const upcomingCalls = scheduledCalls
      .filter(call => !isToday(new Date(call.date)) && new Date(call.date) > today)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 4);

    const attentionItems: { label: string; context: string; href: string; type: 'risk' | 'warning' | 'action' }[] = [];
    const riskIds = new Set(riskProjects.map(project => project.id));

    riskProjects.forEach(project => {
      attentionItems.push({
        label: `${project.name} em risco`,
        context: 'Requer decisão operacional',
        href: `/internal/projects/${project.id}`,
        type: 'risk',
      });
    });

    enrichedProjects.filter(project => project.daysLeft < 0).forEach(project => {
      if (!riskIds.has(project.id)) {
        attentionItems.push({
          label: `${project.name} com prazo ultrapassado`,
          context: `${Math.abs(project.daysLeft)} dias de atraso`,
          href: `/internal/projects/${project.id}`,
          type: 'risk',
        });
      }
    });

    if (pendingCosts.length > 0) {
      attentionItems.push({
        label: `${pendingCosts.length} custos aguardando`,
        context: formatCurrency(pendingCosts.reduce((sum, cost) => sum + cost.amount, 0)),
        href: '/internal/costs',
        type: 'warning',
      });
    }

    enrichedProjects.filter(project => project.stages.length === 0).forEach(project => {
      attentionItems.push({
        label: `${project.name} sem cronograma`,
        context: 'Definir etapas para a obra',
        href: `/internal/projects/${project.id}`,
        type: 'action',
      });
    });

    const stagesByLeader = new Map<string, number>();
    enrichedProjects.forEach(project => {
      project.stages.filter(stage => stage.status === 'in_progress').forEach(stage => {
        stagesByLeader.set(stage.leaderId, (stagesByLeader.get(stage.leaderId) || 0) + 1);
      });
    });

    const overloadedMembers = teamMembers.filter(member => (stagesByLeader.get(member.id) || 0) > 3);
    const unassignedStages = enrichedProjects.flatMap(project =>
      project.stages.filter(stage => stage.status === 'in_progress' && !stage.leaderId)
    );

    const recentUpdates = [...updates]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const projectMap = new Map(projects.map(project => [project.id, project.name]));
    const budgetPercent = totalBudget > 0 ? Math.min(Math.round((totalSpent / totalBudget) * 100), 100) : 0;

    const progressInterpretation = avgProgress >= 60
      ? 'Acima do esperado'
      : avgProgress >= 30
        ? 'Dentro do planejado'
        : 'Abaixo do esperado';

    const budgetInterpretation = budgetPercent > 90
      ? 'Limite crítico'
      : budgetPercent > 70
        ? 'Monitorar de perto'
        : 'Consumo sob controle';

    const ganttItems = enrichedProjects.slice(0, 6).map(project => ({
      id: project.id,
      name: project.name,
      startDate: project.startDate,
      deadline: project.deadline,
      progress: project.progress,
      status: project.status,
    }));

    const heatmapItems = enrichedProjects
      .map(project => ({
        id: project.id,
        name: project.name,
        deadline: project.deadline,
        progress: project.progress,
        daysLeft: project.daysLeft,
      }))
      .sort((a, b) => a.daysLeft - b.daysLeft)
      .slice(0, 6);

    const decisionItems: DecisionItem[] = [];
    if (pendingApprovalsCount > 0) {
      decisionItems.push({
        type: 'approval',
        label: `${pendingApprovalsCount} aprovação${pendingApprovalsCount === 1 ? '' : 'ões'} pendente${pendingApprovalsCount === 1 ? '' : 's'}`,
        context: 'Aguardando resposta do cliente',
        href: '/internal/projects',
      });
    }
    if (pendingCosts.length > 0) {
      decisionItems.push({
        type: 'cost',
        label: `${pendingCosts.length} custos pendentes`,
        context: formatCurrency(pendingCosts.reduce((sum, cost) => sum + cost.amount, 0)),
        href: '/internal/costs',
      });
    }
    enrichedProjects.forEach(project => {
      project.stages.filter(stage => stage.status === 'blocked').forEach(stage => {
        decisionItems.push({
          type: 'blocked',
          label: `${stage.name} bloqueada`,
          context: project.name,
          href: `/internal/projects/${project.id}`,
        });
      });
    });

    return {
      activeProjects,
      riskProjects,
      pendingCosts,
      totalBudget,
      totalSpent,
      enrichedProjects,
      needsAttention,
      avgProgress,
      onTimeCount,
      belowExpected,
      todayCalls,
      upcomingCalls,
      attentionItems,
      overloadedMembers,
      unassignedStages,
      recentUpdates,
      projectMap,
      budgetPercent,
      progressInterpretation,
      budgetInterpretation,
      decisionItems,
      ganttItems,
      heatmapItems,
      overdueProjectsCount,
    };
  }, [projects, costs, updates, calls, teamMembers, today, pendingApprovalsCount]);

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
  const scoreTone: DashboardTone = operationalScore >= 82 ? 'success' : operationalScore >= 64 ? 'warning' : 'danger';
  const focusProject = needsAttention[0] ?? enrichedProjects[0];
  const primaryAction: QueueItem = attentionItems[0]
    ? {
      label: attentionItems[0].label,
      context: attentionItems[0].context,
      href: attentionItems[0].href,
      tone: actionTone(attentionItems[0].type),
      icon: <Zap className="h-4 w-4" />,
    }
    : focusProject
      ? {
        label: focusProject.nextStep,
        context: focusProject.name,
        href: `/internal/projects/${focusProject.id}`,
        tone: priorityTone(focusProject.priority),
        icon: <Target className="h-4 w-4" />,
      }
      : {
        label: 'Operação estável',
        context: 'Nenhuma ação crítica agora',
        href: '/internal/projects',
        tone: 'success',
        icon: <CheckCircle2 className="h-4 w-4" />,
      };

  const urgentQueue: QueueItem[] = [
    ...attentionItems.slice(0, 4).map(item => ({
      label: item.label,
      context: item.context,
      href: item.href,
      tone: actionTone(item.type),
      icon: item.type === 'risk' ? <AlertTriangle className="h-4 w-4" /> : <Zap className="h-4 w-4" />,
    })),
    ...decisionItems.slice(0, 3).map(item => ({
      label: item.label,
      context: item.context,
      href: item.href,
      tone: item.type === 'blocked' ? 'danger' as DashboardTone : item.type === 'cost' ? 'warning' as DashboardTone : 'info' as DashboardTone,
      icon: <FileCheck className="h-4 w-4" />,
    })),
    ...todayCalls.slice(0, 2).map(call => ({
      label: call.title,
      context: format(new Date(call.date), 'HH:mm'),
      tone: 'info' as DashboardTone,
      icon: <Calendar className="h-4 w-4" />,
    })),
  ];
  const queueItems = urgentQueue.length > 0
    ? urgentQueue.slice(0, 7)
    : [
      primaryAction,
      {
        label: 'Revisar carteira',
        context: `${activeProjects.length} obra${activeProjects.length === 1 ? '' : 's'} em andamento`,
        href: '/internal/projects',
        tone: 'neutral' as DashboardTone,
        icon: <Briefcase className="h-4 w-4" />,
      },
      {
        label: 'Conferir próximos prazos',
        context: `${heatmapItems.length} prazo${heatmapItems.length === 1 ? '' : 's'} no radar`,
        href: '/internal/agenda',
        tone: 'neutral' as DashboardTone,
        icon: <Clock className="h-4 w-4" />,
      },
    ];
  const financeTone: DashboardTone = budgetPercent > 90 ? 'danger' : budgetPercent > 70 ? 'warning' : 'success';
  const deadlineTone: DashboardTone = overdueProjectsCount > 0 ? 'danger' : belowExpected > 0 ? 'warning' : 'success';
  const mappedProjectsCount = projects.filter(project => project.latitude != null).length;
  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'João Victor';
  const firstName = getFirstName(displayName);
  const todayLabel = format(today, "EEEE, d 'de' MMMM", { locale: ptBR });
  const commandSummary = urgentQueue.length > 0
    ? `${urgentQueue.length} ponto${urgentQueue.length === 1 ? '' : 's'} precisa${urgentQueue.length === 1 ? '' : 'm'} de decisão`
    : totalRiskSignals > 0
      ? `${totalRiskSignals} risco${totalRiskSignals === 1 ? '' : 's'} no radar`
      : 'Nenhum bloqueio crítico agora';
  const resolverItems = (urgentQueue.length > 0 ? urgentQueue : [primaryAction]).slice(0, 4);
  const monitorItems = queueItems
    .filter(item => item.label !== primaryAction.label || item.context !== primaryAction.context)
    .slice(0, 4);
  const stableProjectsCount = Math.max(0, activeProjects.length - needsAttention.length);
  const resolvedItems: QueueItem[] = [
    {
      label: `${onTimeCount} obra${onTimeCount === 1 ? '' : 's'} no prazo`,
      context: activeProjects.length > 0 ? 'Carteira sem atraso crítico' : 'Sem obras ativas',
      href: '/internal/projects',
      tone: onTimeCount > 0 ? 'success' : 'neutral',
    },
    {
      label: pendingCosts.length > 0 ? `${pendingCosts.length} custo${pendingCosts.length === 1 ? '' : 's'} aguardando` : 'Financeiro sem pendência',
      context: budgetInterpretation,
      href: '/internal/costs',
      tone: pendingCosts.length > 0 ? 'warning' : financeTone,
    },
    {
      label: `${stableProjectsCount} obra${stableProjectsCount === 1 ? '' : 's'} estável${stableProjectsCount === 1 ? '' : 'is'}`,
      context: stableProjectsCount > 0 ? 'Sem intervenção exigida agora' : 'A carteira precisa de acompanhamento',
      href: '/internal/projects',
      tone: stableProjectsCount > 0 ? 'success' : 'warning',
    },
  ];

  return (
    <div className="internal-page">
      <motion.div className="grid gap-4" variants={stagger} initial="hidden" animate="visible">
        <motion.div variants={fadeUp}>
          <OperationalSurface>
            <div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_560px] lg:items-center">
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-muted-foreground">
                  {getGreeting(today)}, {firstName}
                </p>
                <div className="mt-1 flex flex-wrap items-end gap-x-3 gap-y-1">
                  <p className="text-[22px] font-semibold leading-tight tracking-[-0.01em] text-foreground">
                    {commandSummary}
                  </p>
                  <p className="pb-0.5 text-[12px] text-muted-foreground">{todayLabel}</p>
                </div>
                <p className="mt-2 max-w-2xl text-[12px] leading-5 text-muted-foreground">
                  Primeiro resolva pendências, depois acompanhe riscos e carteira. O restante fica abaixo como contexto.
                </p>
              </div>

              <div className="grid grid-cols-3 divide-x divide-border rounded-[6px] border border-border bg-background">
                <div className="px-3 py-3">
                  <p className="text-[10.5px] font-medium text-muted-foreground">Resolver</p>
                  <p className={cn('mt-1 font-mono-data text-[24px] font-semibold leading-none tabular-nums', toneText[resolverItems.length > 0 && urgentQueue.length > 0 ? 'warning' : 'success'])}>
                    {resolverItems.length}
                  </p>
                </div>
                <div className="px-3 py-3">
                  <p className="text-[10.5px] font-medium text-muted-foreground">Monitorar</p>
                  <p className="mt-1 font-mono-data text-[24px] font-semibold leading-none tabular-nums text-foreground">{monitorItems.length}</p>
                </div>
                <div className="px-3 py-3">
                  <p className="text-[10.5px] font-medium text-muted-foreground">Estável</p>
                  <p className={cn('mt-1 font-mono-data text-[24px] font-semibold leading-none tabular-nums', toneText[stableProjectsCount > 0 ? 'success' : 'neutral'])}>
                    {stableProjectsCount}
                  </p>
                </div>
              </div>
            </div>
          </OperationalSurface>
        </motion.div>
      </motion.div>

      <motion.div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_390px]" variants={stagger} initial="hidden" animate="visible">
        <motion.div variants={fadeUp}>
          <OperationalSurface>
            <SectionBar
              title="Quadro de decisão"
              meta="o que resolve a operação hoje"
              action={
                <Link to="/internal/projects" className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">
                  Carteira <ArrowRight className="h-3 w-3" />
                </Link>
              }
            />
            <div className="grid items-start gap-3 p-4 lg:grid-cols-3">
              <WorkLane
                title="Resolver agora"
                meta="bloqueios, custos e atrasos"
                items={resolverItems}
                tone={urgentQueue.length > 0 ? 'warning' : 'success'}
                emptyLabel="Nada crítico"
                emptyContext="Não existe pendência travando a operação neste momento."
              />
              <WorkLane
                title="Monitorar"
                meta="itens que podem virar problema"
                items={monitorItems}
                tone="info"
                emptyLabel="Sem monitoramento imediato"
                emptyContext="Os principais indicadores estão dentro do esperado."
              />
              <WorkLane
                title="Estável / resolvido"
                meta="sinais que não exigem ação"
                items={resolvedItems}
                tone="success"
                emptyLabel="Nada estabilizado ainda"
                emptyContext="Quando a operação tiver itens resolvidos, eles aparecem aqui."
              />
            </div>
          </OperationalSurface>
        </motion.div>

        <motion.div variants={fadeUp}>
          <OperationalSurface>
            <SectionBar
              title="Obra em foco"
              meta={focusProject.priority === 'normal' ? 'em ritmo saudável' : 'precisa de atenção'}
              action={
                <Link to={`/internal/projects/${focusProject.id}`} className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">
                  Abrir <ArrowRight className="h-3 w-3" />
                </Link>
              }
            />
            <div className="p-4">
              <div className="flex min-w-0 items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex min-w-0 items-center gap-2">
                    <p className="truncate text-[15px] font-semibold text-foreground">{focusProject.name}</p>
                    <PriorityBadge priority={focusProject.priority} />
                  </div>
                  <p className="mt-1 truncate text-[12px] text-muted-foreground">{focusProject.client?.company || 'Cliente sem vínculo'}</p>
                </div>
                <span className={cn('shrink-0 font-mono-data text-[24px] font-semibold leading-none tabular-nums', toneText[priorityTone(focusProject.priority)])}>{focusProject.progress}%</span>
              </div>

              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
                  <span>{focusProject.currentStage?.name || 'Etapas'}</span>
                  <span>{focusProject.checkedItems} checks concluídos</span>
                </div>
                <StageMiniBars stages={focusProject.stages} className="max-w-none" />
              </div>

              <div className="mt-4 rounded-[6px] border border-border bg-background p-3">
                <p className="text-[11px] font-medium text-muted-foreground">Próximo passo</p>
                <p className="mt-1 text-[13px] font-semibold text-foreground">{focusProject.nextStep}</p>
                {focusProject.insight && <p className="mt-1 text-[11px] leading-4 text-muted-foreground">{focusProject.insight.text}</p>}
              </div>

              <div className="mt-3 grid grid-cols-3 divide-x divide-border rounded-[6px] border border-border bg-background">
                <div className="px-3 py-2.5">
                  <p className="text-[10.5px] text-muted-foreground">Prazo</p>
                  <p className={cn('mt-1 truncate text-[12px] font-semibold tabular-nums', toneText[focusProject.daysLeft < 0 ? 'danger' : focusProject.daysLeft < 14 ? 'warning' : 'neutral'])}>{daysLabel(focusProject.daysLeft)}</p>
                </div>
                <div className="px-3 py-2.5">
                  <p className="text-[10.5px] text-muted-foreground">Realizado</p>
                  <p className="mt-1 truncate text-[12px] font-semibold tabular-nums text-foreground">{formatCurrency(focusProject.spent)}</p>
                </div>
                <div className="px-3 py-2.5">
                  <p className="text-[10.5px] text-muted-foreground">Dono</p>
                  <p className="mt-1 truncate text-[12px] font-semibold text-foreground">{focusProject.owner?.name?.split(' ')[0] || 'Sem dono'}</p>
                </div>
              </div>
            </div>
          </OperationalSurface>
        </motion.div>
      </motion.div>

      <motion.div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_390px]" variants={stagger} initial="hidden" animate="visible">
        <motion.div variants={fadeUp}>
          <OperationalSurface>
            <SectionBar
              title="Carteira por risco"
              meta={`${activeProjects.length} obra${activeProjects.length === 1 ? '' : 's'} ordenada${activeProjects.length === 1 ? '' : 's'} por prioridade`}
              action={
                <Link to="/internal/projects" className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">
                  Projetos <ArrowRight className="h-3 w-3" />
                </Link>
              }
            />
            <div className="hidden grid-cols-[minmax(220px,1.1fr)_116px_minmax(220px,1fr)_128px_96px] gap-4 border-b border-border bg-muted/25 px-4 py-2.5 text-[10.5px] font-semibold text-muted-foreground lg:grid">
              <span>Obra</span>
              <span>Sinal</span>
              <span>Entregável</span>
              <span>Financeiro</span>
              <span className="text-right">Prazo</span>
            </div>
            <div className="divide-y divide-border">
              {enrichedProjects.slice(0, projectsLimit).map(project => {
                const tone = priorityTone(project.priority);
                const financeSignal: DashboardTone = project.budgetUsage > 90 ? 'danger' : project.budgetUsage > 70 ? 'warning' : 'success';
                return (
                  <Link key={project.id} to={`/internal/projects/${project.id}`} className="group grid gap-3 px-4 py-4 transition-colors hover:bg-accent/35 lg:grid-cols-[minmax(220px,1.1fr)_116px_minmax(220px,1fr)_128px_96px] lg:items-center lg:gap-4">
                    <div className="min-w-0">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className={cn('h-2 w-2 shrink-0 rounded-full', toneDot[tone])} />
                        <p className="truncate text-[13px] font-semibold text-foreground">{project.name}</p>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{project.client?.company || 'Cliente sem vínculo'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <PriorityBadge priority={project.priority} />
                      <span className="text-[10.5px] font-semibold tabular-nums text-muted-foreground">{project.progress}%</span>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-semibold text-foreground">{project.nextStep}</p>
                      <div className="mt-2 flex items-center gap-3">
                        <StageMiniBars stages={project.stages} className="max-w-[128px]" />
                        <span className="truncate text-[10.5px] text-muted-foreground">{project.owner?.name || 'Sem responsável'}</span>
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className={cn('text-[12px] font-semibold tabular-nums', toneText[financeSignal])}>{project.budgetUsage}%</span>
                        <span className="truncate text-[10.5px] text-muted-foreground">{formatCurrency(project.spent)}</span>
                      </div>
                      <div className="mt-2">
                        <ProgressTrack value={project.budgetUsage} tone={financeSignal} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 lg:justify-end">
                      <span className={cn('text-[11px] font-semibold tabular-nums', toneText[project.daysLeft < 0 ? 'danger' : project.daysLeft < 14 ? 'warning' : 'neutral'])}>
                        {daysLabel(project.daysLeft)}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/25 transition-transform group-hover:translate-x-0.5 group-hover:text-muted-foreground" />
                    </div>
                  </Link>
                );
              })}
              {enrichedProjects.length > projectsLimit && (
                <button type="button" onClick={() => setProjectsLimit(limit => limit + 5)} className="w-full px-4 py-3 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground">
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
                title="Financeiro"
                meta={budgetInterpretation}
                action={
                  <Link to="/internal/costs" className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">
                    Custos <ArrowRight className="h-3 w-3" />
                  </Link>
                }
              />
              <div className="p-4">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-medium text-muted-foreground">Realizado</p>
                    <p className={cn('mt-1 font-mono-data text-[28px] font-semibold leading-none tabular-nums', toneText[financeTone])}>{formatCurrency(totalSpent)}</p>
                  </div>
                  <p className="shrink-0 font-mono-data text-[20px] font-semibold tabular-nums text-foreground">{budgetPercent}%</p>
                </div>
                <div className="mt-4">
                  <ProgressTrack value={budgetPercent} tone={financeTone} />
                </div>
                <div className="mt-4 divide-y divide-border">
                  <DetailRow label="Orçamento" value={formatCurrency(totalBudget)} detail="contratado" tone="neutral" icon={<Wallet className="h-4 w-4" />} />
                  <DetailRow label="Pendências" value={pendingCosts.length} detail="custos aguardando" tone={pendingCosts.length > 0 ? 'warning' : 'success'} icon={<FileCheck className="h-4 w-4" />} />
                </div>
              </div>
            </OperationalSurface>

            <OperationalSurface>
              <SectionBar
                title="Ritmo"
                meta={`${teamMembers.length} profissionais · ${onlineUsers.size} online`}
              />
              <div className="divide-y divide-border px-4">
                <DetailRow label="Agenda hoje" value={todayCalls.length} detail={upcomingCalls.length > 0 ? `${upcomingCalls.length} próximos` : 'sem compromisso próximo'} tone={todayCalls.length > 0 ? 'info' : 'success'} icon={<Calendar className="h-4 w-4" />} />
                <DetailRow label="Atualizações" value={recentUpdates.length} detail="atividade registrada" tone="neutral" icon={<Activity className="h-4 w-4" />} />
                <DetailRow label="Sobrecarga" value={overloadedMembers.length} detail="membros acima do limite" tone={overloadedMembers.length > 0 ? 'warning' : 'success'} icon={<AlertTriangle className="h-4 w-4" />} />
                <DetailRow label="Sem líder" value={unassignedStages.length} detail="etapas sem responsável" tone={unassignedStages.length > 0 ? 'danger' : 'success'} icon={<Users className="h-4 w-4" />} />
              </div>
            </OperationalSurface>
          </div>
        </motion.div>
      </motion.div>

      <motion.div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_420px]" variants={stagger} initial="hidden" animate="visible">
        <motion.div variants={fadeUp}>
          <OperationalSurface>
            <SectionBar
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
              title="Atividade"
              meta={recentUpdates.length > 0 ? `${recentUpdates.length} atualizações` : 'sem histórico recente'}
            />
            <div className="divide-y divide-border">
              {recentUpdates.length > 0 ? (
                recentUpdates.slice(0, updatesLimit).map(update => (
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
                <button type="button" onClick={() => setUpdatesLimit(limit => limit + 5)} className="w-full px-4 py-3 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground">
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
                {todayCalls.length > 0 ? todayCalls.slice(0, 4).map(call => (
                  <QueueRow
                    key={call.id}
                    compact
                    item={{
                      label: call.title,
                      context: format(new Date(call.date), 'HH:mm'),
                      tone: 'info',
                      icon: <Calendar className="h-4 w-4" />,
                    }}
                  />
                )) : (
                  <div className="px-3 py-5 text-[12px] text-muted-foreground">Nenhum compromisso.</div>
                )}
              </div>
              <div className="divide-y divide-border rounded-[6px] border border-border bg-background">
                <div className="px-3 py-2 text-[11px] font-semibold text-muted-foreground">Próximos</div>
                {upcomingCalls.length > 0 ? upcomingCalls.map(call => (
                  <QueueRow
                    key={call.id}
                    compact
                    item={{
                      label: call.title,
                      context: format(new Date(call.date), "dd MMM 'às' HH:mm", { locale: ptBR }),
                      tone: 'neutral',
                      icon: <Clock className="h-4 w-4" />,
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
              title="Mapa"
              meta={`${mappedProjectsCount} obras localizadas`}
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
