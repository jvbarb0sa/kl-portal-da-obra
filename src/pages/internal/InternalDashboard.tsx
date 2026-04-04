import { useMemo } from 'react';
import { differenceInDays, format, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { getProjectStages, getProjectSpent } from '@/stores/projectStore';
import { formatCurrency } from '@/lib/utils';
import { useProjectStore } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { getTeamMembers } from '@/stores/teamStore';
import { getClient } from '@/stores/clientStore';
import { getOperationalInsight } from '@/components/OperationalInsight';
import { EmptyState } from '@/components/EmptyState';
import { PageHero, HeroStatChip } from '@/components/PageHero';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/components/AuthProvider';
import { usePresence } from '@/hooks/usePresence';
import { relativeTime } from '@/lib/relativeTime';
import type { Project, Stage } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import {
  ArrowRight, AlertTriangle, Calendar, ChevronRight, LayoutGrid,
  Activity, Users, DollarSign, TrendingUp, Target, Zap, CheckCircle2,
  Briefcase, Sun, Moon, Sunset,
} from 'lucide-react';

/* ── Motion variants ── */
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] } },
};

/* ── Helpers ── */
function getGreeting(): { text: string; icon: React.ElementType } {
  const h = new Date().getHours();
  if (h < 12) return { text: 'Bom dia', icon: Sun };
  if (h < 18) return { text: 'Boa tarde', icon: Sunset };
  return { text: 'Boa noite', icon: Moon };
}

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
    return <Badge variant="destructive" className="text-[9px] font-bold uppercase tracking-wider">Risco</Badge>;
  }
  if (priority === 'attention') {
    return <Badge className="text-[9px] font-bold uppercase tracking-wider bg-[hsl(var(--status-warning)/0.1)] text-[hsl(var(--status-warning))] border-[hsl(var(--status-warning)/0.2)] hover:bg-[hsl(var(--status-warning)/0.15)]">Atenção</Badge>;
  }
  return <Badge variant="secondary" className="text-[9px] font-bold uppercase tracking-wider bg-[hsl(var(--status-success)/0.1)] text-[hsl(var(--status-success))] border-[hsl(var(--status-success)/0.2)]">OK</Badge>;
}

/* ── Section Header ── */
function SectionHeader({ icon: Icon, title, action }: { icon: React.ElementType; title: string; action?: React.ReactNode }) {
  return (
    <div className="px-5 py-3.5 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <Icon className="h-3.5 w-3.5 text-foreground/40" />
        <h3 className="text-[13px] font-semibold text-foreground">{title}</h3>
      </div>
      {action}
    </div>
  );
}

/* ── Summary Strip ── */
function DashboardSummaryStrip({
  activeCount,
  riskCount,
  avgProgress,
  pendingCostsCount,
  totalBudget,
  totalSpent,
}: {
  activeCount: number;
  riskCount: number;
  avgProgress: number;
  pendingCostsCount: number;
  totalBudget: number;
  totalSpent: number;
}) {
  const budgetPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  const chips: { label: string; value: string; tone?: 'positive' | 'warning' | 'risk' }[] = [
    { label: 'Obras Ativas', value: String(activeCount) },
    { label: 'Em Risco', value: String(riskCount), tone: riskCount > 0 ? 'risk' : 'positive' },
    { label: 'Progresso Médio', value: `${Math.round(avgProgress)}%`, tone: avgProgress >= 50 ? 'positive' : avgProgress > 0 ? 'warning' : undefined },
    { label: 'Orçamento Consumido', value: `${budgetPct}%`, tone: budgetPct > 90 ? 'risk' : budgetPct > 70 ? 'warning' : undefined },
    ...(pendingCostsCount > 0 ? [{ label: 'Custos Pendentes', value: String(pendingCostsCount), tone: 'warning' as const }] : []),
  ];

  const toneMap = {
    positive: 'text-[hsl(var(--status-success))]',
    warning: 'text-[hsl(var(--status-warning))]',
    risk: 'text-destructive',
  };

  return (
    <motion.div
      className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-none"
      variants={fadeUp}
      initial="hidden"
      animate="visible"
    >
      {chips.map((chip) => (
        <div
          key={chip.label}
          className="flex items-center gap-2 bg-card border border-border rounded-[6px] px-3.5 py-2 shrink-0"
        >
          <span className="text-[9px] font-semibold uppercase tracking-[0.08em] text-muted-foreground whitespace-nowrap">
            {chip.label}
          </span>
          <span className={`text-[14px] font-bold tabular-nums ${chip.tone ? toneMap[chip.tone] : 'text-foreground'}`}>
            {chip.value}
          </span>
        </div>
      ))}
    </motion.div>
  );
}

/* ── Main ── */
const InternalDashboard = () => {
  useChecklistStore();
  const navigate = useNavigate();
  const { projects, calls, costs, updates } = useProjectStore();
  const { user, profile } = useAuth();
  const onlineUsers = usePresence(user?.id);
  const teamMembers = getTeamMembers();

  const today = new Date();
  const firstName = profile?.full_name?.split(' ')[0] || 'Gestor';
  const greeting = getGreeting();
  const GreetingIcon = greeting.icon;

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

  // ── Data calculations ──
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
    ? activeProjects.reduce((s, p) => s + getProjectProgressWithChecklist(p.id), 0) / activeProjects.length
    : 0;
  const onTimeCount = enrichedProjects.filter(p => p.priority === 'normal').length;
  const belowExpected = enrichedProjects.filter(p => p.priority === 'attention').length;

  const scheduledCalls = calls.filter(c => c.status === 'scheduled');
  const todayCalls = scheduledCalls.filter(c => isToday(new Date(c.date)));
  const upcomingCalls = scheduledCalls
    .filter(c => !isToday(new Date(c.date)) && new Date(c.date) > today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 3);

  // Attention items
  const attentionItems: { label: string; context: string; href: string; type: 'risk' | 'warning' | 'action' }[] = [];

  riskProjects.forEach(p => {
    attentionItems.push({ label: `${p.name} em risco`, context: 'Requer ação imediata', href: `/internal/projects/${p.id}`, type: 'risk' });
  });

  const overdueProjects = enrichedProjects.filter(p => p.daysLeft < 0);
  overdueProjects.forEach(p => {
    if (!riskProjects.find(r => r.id === p.id)) {
      attentionItems.push({ label: `${p.name} — prazo ultrapassado`, context: `${Math.abs(p.daysLeft)} dias de atraso`, href: `/internal/projects/${p.id}`, type: 'risk' });
    }
  });

  if (pendingCosts.length > 0) {
    attentionItems.push({ label: `${pendingCosts.length} custos aguardando aprovação`, context: formatCurrency(pendingCosts.reduce((s, c) => s + c.amount, 0)), href: '/internal/costs', type: 'warning' });
  }

  const noStages = activeProjects.filter(p => getProjectStages(p.id).length === 0);
  noStages.forEach(p => {
    attentionItems.push({ label: `${p.name} sem etapas definidas`, context: 'Cronograma não configurado', href: `/internal/projects/${p.id}`, type: 'action' });
  });

  // Team load
  const stagesByLeader = new Map<string, number>();
  activeProjects.forEach(p => {
    getProjectStages(p.id).filter(s => s.status === 'in_progress').forEach(s => {
      stagesByLeader.set(s.leaderId, (stagesByLeader.get(s.leaderId) || 0) + 1);
    });
  });
  const overloadedMembers = teamMembers.filter(m => (stagesByLeader.get(m.id) || 0) > 3);
  const unassignedStages = activeProjects.flatMap(p =>
    getProjectStages(p.id).filter(s => s.status === 'in_progress' && !s.leaderId)
  );

  const recentUpdates = [...updates]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const projectMap = new Map(projects.map(p => [p.id, p.name]));
  const budgetPercent = totalBudget > 0 ? Math.min(Math.round((totalSpent / totalBudget) * 100), 100) : 0;

  /* ── Subtitle for hero ── */
  const heroSubtitle = needsAttention.length > 0
    ? `${needsAttention.length} obra${needsAttention.length > 1 ? 's' : ''} ${needsAttention.length > 1 ? 'exigem' : 'exige'} atenção · ${activeProjects.length} ativa${activeProjects.length > 1 ? 's' : ''}`
    : `${activeProjects.length} obra${activeProjects.length > 1 ? 's' : ''} ativa${activeProjects.length > 1 ? 's' : ''} com ${Math.round(avgProgress)}% de progresso médio`;

  return (
    <div className="p-5 md:p-7 space-y-5">

      {/* ═══════════ 1. HERO ═══════════ */}
      <PageHero
        title={`${greeting.text}, ${firstName}`}
        subtitle={heroSubtitle}
        icon={<GreetingIcon />}
      >
        {onlineUsers.size > 0 && (
          <div className="flex items-center gap-2 bg-secondary border border-border rounded-[6px] px-3.5 py-2">
            <span className="h-2 w-2 rounded-full bg-[hsl(var(--status-success))] animate-pulse" />
            <span className="text-[11px] text-muted-foreground">
              <strong className="font-semibold text-foreground">{onlineUsers.size}</strong> online
            </span>
          </div>
        )}
        {todayCalls.length > 0 && (
          <div className="flex items-center gap-2 bg-secondary border border-border rounded-[6px] px-3.5 py-2">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-[11px] text-muted-foreground">
              <strong className="font-semibold text-foreground">{todayCalls.length}</strong> compromisso{todayCalls.length !== 1 ? 's' : ''}
            </span>
          </div>
        )}
      </PageHero>

      {/* ═══════════ 2. SUMMARY STRIP ═══════════ */}
      <DashboardSummaryStrip
        activeCount={activeProjects.length}
        riskCount={riskProjects.length}
        avgProgress={avgProgress}
        pendingCostsCount={pendingCosts.length}
        totalBudget={totalBudget}
        totalSpent={totalSpent}
      />

      {/* ═══════════ 3. ATTENTION TODAY ═══════════ */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible">
        {attentionItems.length > 0 ? (
          <div className="rounded-[6px] border border-border bg-card overflow-hidden">
            <SectionHeader
              icon={Zap}
              title="Atenção Hoje"
              action={
                <Badge variant="outline" className="text-[10px] font-semibold tabular-nums">
                  {attentionItems.length} {attentionItems.length === 1 ? 'item' : 'itens'}
                </Badge>
              }
            />
            <Separator />
            <div>
              {attentionItems.slice(0, 5).map((item, i) => (
                <Link
                  key={i}
                  to={item.href}
                  className="group flex items-center gap-3.5 px-5 py-3 hover:bg-accent/50 active:scale-[0.998] transition-all border-b border-border/40 last:border-b-0"
                >
                  <div className={`w-2 h-2 rounded-full shrink-0 ${
                    item.type === 'risk' ? 'bg-destructive' : item.type === 'warning' ? 'bg-[hsl(var(--status-warning))]' : 'bg-primary'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-foreground truncate">{item.label}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{item.context}</p>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-muted-foreground transition-colors shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 px-2 py-3">
            <CheckCircle2 className="h-4 w-4 text-[hsl(var(--status-success))]" />
            <p className="text-[12.5px] text-muted-foreground font-medium">
              Nenhum item crítico hoje — operação sob controle
            </p>
          </div>
        )}
      </motion.div>

      {/* ═══════════ 4. OBRAS QUE EXIGEM AÇÃO ═══════════ */}
      <motion.div
        className="rounded-[6px] border border-border bg-card overflow-hidden"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
      >
        <SectionHeader
          icon={Target}
          title="Obras que Exigem Ação"
          action={
            <Link
              to="/internal/projects"
              className="text-[11px] font-semibold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group"
            >
              Todos os projetos
              <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          }
        />
        <Separator />
        <motion.div variants={stagger} initial="hidden" animate="visible">
          {enrichedProjects.slice(0, 6).map((p) => (
            <motion.div key={p.id} variants={fadeUp}>
              <Link
                to={`/internal/projects/${p.id}`}
                className="group flex items-center gap-4 px-5 py-3.5 hover:bg-accent/40 active:scale-[0.998] transition-all border-b border-border/30 last:border-b-0"
              >
                {/* Priority indicator */}
                <div className={`w-1 h-10 rounded-full shrink-0 ${
                  p.priority === 'risk' ? 'bg-destructive'
                  : p.priority === 'attention' ? 'bg-[hsl(var(--status-warning))]'
                  : 'bg-[hsl(var(--status-success))]'
                }`} />

                {/* Name + Client */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-semibold text-foreground truncate">{p.name}</p>
                    <PriorityBadge priority={p.priority} />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{p.client?.company}</p>
                </div>

                {/* Progress */}
                <div className="w-20 shrink-0 hidden md:block">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-semibold tabular-nums text-foreground">{p.progress}%</span>
                  </div>
                  <Progress value={p.progress} className="h-[4px]" />
                </div>

                {/* Next step */}
                <div className="hidden lg:block min-w-0 max-w-[180px]">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Próximo</p>
                  <p className="text-[11px] text-foreground font-medium truncate">{p.nextStep}</p>
                </div>

                {/* Deadline */}
                <div className="hidden xl:block text-right shrink-0">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Prazo</p>
                  <p className={`text-[11px] font-semibold tabular-nums ${
                    p.daysLeft < 0 ? 'text-destructive' : p.daysLeft < 14 ? 'text-[hsl(var(--status-warning))]' : 'text-foreground'
                  }`}>
                    {p.daysLeft < 0 ? `${Math.abs(p.daysLeft)}d atraso` : `${p.daysLeft}d`}
                  </p>
                </div>

                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-foreground transition-all group-hover:translate-x-0.5 shrink-0" />
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* ═══════════ GRID: Agenda + Health + Team ═══════════ */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-3 gap-4"
        variants={stagger}
        initial="hidden"
        animate="visible"
      >
        {/* ── 5. OPERATIONAL AGENDA ── */}
        <motion.div
          className="rounded-[6px] border border-border bg-card overflow-hidden hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:-translate-y-[1px] transition-all duration-200"
          variants={fadeUp}
        >
          <SectionHeader icon={Calendar} title="Agenda Operacional" />
          <Separator />
          <div className="px-5 py-3 space-y-2.5">
            {todayCalls.length > 0 && (
              <div>
                <p className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground mb-1.5">Hoje</p>
                {todayCalls.map(c => (
                  <div key={c.id} className="flex items-center gap-2 py-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                    <p className="text-[12px] font-medium text-foreground truncate flex-1">{c.title}</p>
                    <Badge variant="outline" className="text-[10px] tabular-nums px-1.5 py-0">
                      {format(new Date(c.date), 'HH:mm')}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
            {upcomingCalls.length > 0 && (
              <div>
                <p className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground mb-1.5">Próximos</p>
                {upcomingCalls.map(c => (
                  <div key={c.id} className="flex items-center gap-2 py-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/30 shrink-0" />
                    <p className="text-[12px] text-foreground truncate flex-1">{c.title}</p>
                    <Badge variant="outline" className="text-[10px] tabular-nums px-1.5 py-0">
                      {format(new Date(c.date), "dd MMM", { locale: ptBR })}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
            {todayCalls.length === 0 && upcomingCalls.length === 0 && (
              <p className="text-[12px] text-muted-foreground py-3 text-center">Nenhum compromisso agendado</p>
            )}
          </div>
        </motion.div>

        {/* ── 6. OPERATIONS HEALTH ── */}
        <motion.div
          className="rounded-[6px] border border-border bg-card overflow-hidden hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:-translate-y-[1px] transition-all duration-200"
          variants={fadeUp}
        >
          <SectionHeader icon={TrendingUp} title="Saúde Operacional" />
          <Separator />
          <div className="px-5 py-4 space-y-3">
            <HealthMetric label="Obras ativas" value={String(activeProjects.length)} />
            <HealthMetric label="No prazo" value={String(onTimeCount)} tone="positive" />
            <HealthMetric label="Atenção" value={String(belowExpected)} tone={belowExpected > 0 ? 'warning' : 'positive'} />
            <HealthMetric label="Em risco" value={String(riskProjects.length)} tone={riskProjects.length > 0 ? 'risk' : 'positive'} />
            <HealthMetric label="Progresso médio" value={`${Math.round(avgProgress)}%`} />
            {pendingCosts.length > 0 && (
              <HealthMetric label="Bloqueio financeiro" value={`${pendingCosts.length} pendentes`} tone="warning" />
            )}
          </div>
        </motion.div>

        {/* ── 7. TEAM & LOAD ── */}
        <motion.div
          className="rounded-[6px] border border-border bg-card overflow-hidden hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:-translate-y-[1px] transition-all duration-200"
          variants={fadeUp}
        >
          <SectionHeader
            icon={Users}
            title="Equipe"
            action={
              <Link to="/internal/team" className="text-[10px] font-semibold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group">
                Gerenciar <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            }
          />
          <Separator />
          <div className="px-5 py-4 space-y-3">
            <HealthMetric label="Profissionais cadastrados" value={String(teamMembers.length)} />
            <HealthMetric label="Online agora" value={String(onlineUsers.size)} tone="positive" />
            {overloadedMembers.length > 0 && (
              <HealthMetric label="Sobrecarga" value={`${overloadedMembers.length} membros`} tone="warning" />
            )}
            {unassignedStages.length > 0 && (
              <HealthMetric label="Etapas sem líder" value={String(unassignedStages.length)} tone="risk" />
            )}
            {overloadedMembers.length === 0 && unassignedStages.length === 0 && (
              <div className="flex items-center gap-1.5 pt-1">
                <CheckCircle2 className="h-3 w-3 text-[hsl(var(--status-success))]" />
                <p className="text-[11px] text-muted-foreground">Sem alertas de carga</p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* ═══════════ GRID: Activity + Financial ═══════════ */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4"
        variants={stagger}
        initial="hidden"
        animate="visible"
      >
        {/* ── 8. RECENT ACTIVITY ── */}
        <motion.div
          className="rounded-[6px] border border-border bg-card overflow-hidden hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:-translate-y-[1px] transition-all duration-200"
          variants={fadeUp}
        >
          <SectionHeader
            icon={Activity}
            title="Atividade Recente"
            action={
              <Link
                to="/internal/timeline"
                className="text-[11px] font-semibold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group"
              >
                Ver tudo <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            }
          />
          <Separator />
          <div>
            {recentUpdates.length === 0 ? (
              <div className="px-5 py-6 text-center">
                <p className="text-[12px] text-muted-foreground">Nenhuma atividade registrada</p>
              </div>
            ) : (
              <motion.div variants={stagger} initial="hidden" animate="visible">
                {recentUpdates.map((u, i) => (
                  <motion.div
                    key={u.id}
                    variants={fadeUp}
                    className={`flex items-start gap-3 px-5 py-2.5 ${i < recentUpdates.length - 1 ? 'border-b border-border/30' : ''}`}
                  >
                    <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-medium text-foreground truncate">{u.title}</p>
                      <p className="text-[10.5px] text-muted-foreground mt-0.5">
                        {projectMap.get(u.projectId) || 'Projeto'}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-[9px] tabular-nums px-1.5 py-0 shrink-0 mt-0.5">
                      {relativeTime(u.createdAt)}
                    </Badge>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* ── 9. FINANCIAL SUMMARY ── */}
        <motion.div
          className="rounded-[6px] border border-border bg-card overflow-hidden hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:-translate-y-[1px] transition-all duration-200"
          variants={fadeUp}
        >
          <SectionHeader
            icon={DollarSign}
            title="Resumo Financeiro"
            action={
              <Link to="/internal/costs" className="text-[10px] font-semibold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group">
                Detalhes <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            }
          />
          <Separator />
          <div className="px-5 py-4 space-y-4">
            <div>
              <div className="flex items-baseline justify-between mb-1">
                <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Orçamento</p>
                <p className="text-[11px] tabular-nums font-semibold text-foreground">{formatCurrency(totalBudget)}</p>
              </div>
              <div className="flex items-baseline justify-between mb-2">
                <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Realizado</p>
                <p className={`text-[11px] tabular-nums font-semibold ${totalSpent > totalBudget ? 'text-destructive' : 'text-foreground'}`}>
                  {formatCurrency(totalSpent)}
                </p>
              </div>
              <Progress
                value={budgetPercent}
                className={`h-[5px] ${totalSpent > totalBudget ? '[&>div]:bg-destructive' : '[&>div]:bg-primary'}`}
              />
              <p className="text-[10px] text-muted-foreground mt-1.5 tabular-nums">
                {totalBudget > 0 ? `${budgetPercent}% consumido` : 'Sem orçamento'}
              </p>
            </div>

            {pendingCosts.length > 0 && (
              <Link
                to="/internal/costs"
                className="block rounded-[6px] border border-[hsl(var(--status-warning)/0.2)] bg-[hsl(var(--status-warning)/0.05)] px-3 py-2.5 hover:bg-[hsl(var(--status-warning)/0.1)] active:scale-[0.985] transition-all"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold text-[hsl(var(--status-warning))]">
                      {pendingCosts.length} custos pendentes
                    </p>
                    <p className="text-[10px] text-muted-foreground tabular-nums">
                      {formatCurrency(pendingCosts.reduce((s, c) => s + c.amount, 0))}
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold text-[hsl(var(--status-warning))]">
                    Aprovar →
                  </span>
                </div>
              </Link>
            )}
          </div>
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
}: {
  label: string;
  value: string;
  tone?: 'positive' | 'warning' | 'risk';
}) {
  const toneConfig = {
    risk: { badge: 'bg-destructive/10 text-destructive border-destructive/20' },
    warning: { badge: 'bg-[hsl(var(--status-warning)/0.1)] text-[hsl(var(--status-warning))] border-[hsl(var(--status-warning)/0.2)]' },
    positive: { badge: 'bg-[hsl(var(--status-success)/0.1)] text-[hsl(var(--status-success))] border-[hsl(var(--status-success)/0.2)]' },
  };

  const config = tone ? toneConfig[tone] : null;

  return (
    <div className="flex items-center justify-between py-0.5">
      <p className="text-[11.5px] text-muted-foreground">{label}</p>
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
